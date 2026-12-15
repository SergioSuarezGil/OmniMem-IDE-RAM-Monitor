'use strict';

import { commands, window, workspace, type ExtensionContext } from 'vscode';
import {
  buildStatusBarItem,
  getConfiguredRefreshIntervalMs,
  refreshStatusBar,
  renderMemoryUsage,
} from './ui/statusBar';
import { reportDuplicateExtensions } from './ui/duplicates';
import type { EditorMemoryUsage } from './types';

export function activate(context: ExtensionContext): void {
  const statusBarItem = buildStatusBarItem();
  const outputChannel = window.createOutputChannel('OmniMem');
  context.subscriptions.push(statusBarItem, outputChannel);

  // Skip refreshes while one is still running: `ps`/PowerShell can take
  // longer than the interval on a loaded system, and overlapping execs are
  // wasted work.
  let currentUsage: EditorMemoryUsage | undefined;
  let refreshInFlight = false;
  const refresh = async (): Promise<void> => {
    if (refreshInFlight) return;
    refreshInFlight = true;
    try {
      currentUsage = await refreshStatusBar(statusBarItem);
    } finally {
      refreshInFlight = false;
    }
  };

  let timer: NodeJS.Timeout = setInterval(refresh, getConfiguredRefreshIntervalMs());
  context.subscriptions.push({ dispose: () => clearInterval(timer) });

  context.subscriptions.push(
    workspace.onDidChangeConfiguration((event) => {
      const intervalChanged = event.affectsConfiguration('memoryMonitor.refreshIntervalMs');
      const formatChanged = event.affectsConfiguration('memoryMonitor.displayFormat');
      if (formatChanged && currentUsage) {
        renderMemoryUsage(statusBarItem, currentUsage);
      }
      if (intervalChanged) {
        clearInterval(timer);
        timer = setInterval(refresh, getConfiguredRefreshIntervalMs());
        refresh();
      }
    })
  );

  context.subscriptions.push(
    commands.registerCommand('memoryMonitor.refresh', refresh)
  );
  context.subscriptions.push(
    commands.registerCommand('memoryMonitor.checkDuplicateExtensions', () =>
      reportDuplicateExtensions(context, outputChannel)
    )
  );

  refresh();
}

export function deactivate(): void {}
