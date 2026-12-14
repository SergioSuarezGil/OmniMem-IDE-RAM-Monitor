'use strict';

import { ProcessMatchMode, ProcessSummary, WindowsProcessItem } from '../types';

// Pure, editor-agnostic process matching. No dependency on `vscode`,
// `child_process` or any I/O, so it can be unit tested with `node --test`.

const BYTES_PER_KB = 1024;
const PS_HEADER_ROWS = 1;
const PS_LINE_PATTERN = /^(\d+)\s+(\d+)\s+(.*)$/;
// After a prefix match, the next character must be a path/arg boundary so
// "/Applications/Windsurf.app.backup/..." does not match "/Applications/Windsurf.app".
const PREFIX_BOUNDARY_PATTERN = /^(?:[/\s]|$)/;

/**
 * On macOS, Electron ships helper processes (Renderer/GPU/Plugin) as separate
 * ".app" bundles nested inside the main app bundle. Every process that
 * belongs to this editor instance - whatever fork it is (VS Code, Grok Build
 * (Cursor), Devin Desktop (Windsurf), Antigravity IDE, Kiro, TRAE,
 * VSCodium...) - lives under the FIRST ".app" segment of the extension
 * host's own execPath. Extracting that root lets us group all related
 * processes without hardcoding any product name.
 *
 * Known limitation: this takes the FIRST ".app/" occurrence in the path. If
 * an ancestor directory (not the actual bundle) were literally named with a
 * ".app" suffix, the extracted root would be wrong. This is not expected in
 * practice (installers don't produce such paths) and is accepted as-is.
 */
export const getMacAppBundleRoot = (execPath: string): string | null => {
  const bundleMarker = '.app/';
  const markerIndex = execPath.indexOf(bundleMarker);
  if (markerIndex === -1) return null;
  return execPath.slice(0, markerIndex + '.app'.length);
};

/**
 * Parses `ps -eo pid,rss,command` output (RSS in KB) and sums the RSS of the
 * lines whose command matches `matchSubstring`.
 *
 * `matchMode` controls how the command line is compared:
 *  - 'prefix': the command must START with `matchSubstring` (argv[0] check).
 *    This avoids counting unrelated processes that merely mention the path
 *    as an argument (e.g. `vim /Applications/Windsurf.app/notes.txt`).
 *    A target ending in '/' matches commands inside that directory.
 *  - 'substring': the command must CONTAIN `matchSubstring` anywhere.
 */
export const sumRssForMatchingProcesses = (
  psOutput: string,
  matchSubstring: string,
  matchMode: ProcessMatchMode = 'substring'
): ProcessSummary => {
  const isDirectoryPrefix = matchSubstring.endsWith('/');
  const dataLines = psOutput.split('\n').slice(PS_HEADER_ROWS);
  return dataLines.reduce<ProcessSummary>(
    (totals, line) => {
      const trimmedLine = line.trim();
      if (!trimmedLine) return totals;
      const match = trimmedLine.match(PS_LINE_PATTERN);
      if (!match) return totals;
      const [, , rssKbText, command] = match;
      const matches =
        matchMode === 'prefix'
          ? command.startsWith(matchSubstring) &&
            (isDirectoryPrefix || PREFIX_BOUNDARY_PATTERN.test(command.slice(matchSubstring.length)))
          : command.includes(matchSubstring);
      if (!matches) return totals;
      return { totalKb: totals.totalKb + parseInt(rssKbText, 10), matched: totals.matched + 1 };
    },
    { totalKb: 0, matched: 0 }
  );
};

/**
 * Parses the JSON emitted by the Windows process snapshot (WorkingSetSize is
 * in bytes there) and sums the working set of processes whose ExecutablePath
 * matches exactly - Electron on Windows relaunches the very same binary for
 * every process type, so an exact path match is enough.
 */
export const sumRssForMatchingProcessesWindows = (
  jsonText: string,
  execPath: string
): ProcessSummary => {
  let processList: WindowsProcessItem[];
  try {
    const parsed = JSON.parse(jsonText) as WindowsProcessItem | WindowsProcessItem[];
    processList = Array.isArray(parsed) ? parsed : [parsed];
  } catch {
    // Distinguish "couldn't parse the snapshot" from "parsed fine, but zero
    // processes matched" so callers can surface an accurate error message.
    return { totalKb: 0, matched: 0, parseError: true };
  }

  const targetPath = execPath.toLowerCase();
  const totals = processList.reduce(
    (acc, proc) => {
      if (proc.ExecutablePath?.toLowerCase() !== targetPath) return acc;
      return { totalKb: acc.totalKb + (proc.WorkingSetSize ?? 0) / BYTES_PER_KB, matched: acc.matched + 1 };
    },
    { totalKb: 0, matched: 0 }
  );

  return { totalKb: Math.round(totals.totalKb), matched: totals.matched, parseError: false };
};

/**
 * Editor-agnostic strategy selection: picks how to match this editor's own
 * processes in a process snapshot, purely from `platform` and `execPath`.
 * This is the single point that decides "macOS uses the .app bundle root,
 * Linux/Windows use the exact execPath" - kept pure and exported so the
 * platform-selection logic itself is unit-testable without mocking
 * `child_process` or `process.platform`.
 */
export const summarizeProcessSnapshot = (
  platform: NodeJS.Platform,
  execPath: string,
  rawSnapshot: string
): ProcessSummary => {
  if (platform === 'win32') return sumRssForMatchingProcessesWindows(rawSnapshot, execPath);
  if (platform === 'darwin') {
    const bundleRoot = getMacAppBundleRoot(execPath);
    if (bundleRoot) return sumRssForMatchingProcesses(rawSnapshot, `${bundleRoot}/`, 'prefix');
  }
  return sumRssForMatchingProcesses(rawSnapshot, execPath, 'prefix');
};
