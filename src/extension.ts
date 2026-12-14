'use strict';

import { commands, window, workspace, type ExtensionContext } from 'vscode';
import {
  buildStatusBarItem,
  getConfiguredRefreshIntervalMs,
  refreshStatusBar,
} from './ui/statusBar';
import { reportDuplicateExtensions } from './ui/duplicates';

export function activate(context: ExtensionContext): void {
  const statusBarItem = buildStatusBarItem();
  const outputChannel = window.createOutputChannel('OmniMem');
  context.subscriptions.push(statusBarItem, outputChannel);

  // Skip refreshes while one is still running: `ps`/PowerShell can take
  // longer than the interval on a loaded system, and overlapping execs are
  // wasted work.
  let refreshInFlight = false;
  const refresh = async (): Promise<void> => {
    if (refreshInFlight) return;
    refreshInFlight = true;
    try {
      await refreshStatusBar(statusBarItem);
    } finally {
      refreshInFlight = false;
    }
  };

  let timer: NodeJS.Timeout = setInterval(refresh, getConfiguredRefreshIntervalMs());
  context.subscriptions.push({ dispose: () => clearInterval(timer) });

  context.subscriptions.push(
    workspace.onDidChangeConfiguration((event) => {
      if (event.affectsConfiguration('memoryMonitor.refreshIntervalMs')) {
        clearInterval(timer);
        timer = setInterval(refresh, getConfiguredRefreshIntervalMs());
      }
      if (
        event.affectsConfiguration('memoryMonitor.refreshIntervalMs') ||
        event.affectsConfiguration('memoryMonitor.displayFormat')
      ) {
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
