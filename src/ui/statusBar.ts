'use strict';

import { StatusBarAlignment, window, workspace, type StatusBarItem } from 'vscode';
import { formatMemoryStatus } from '../domain/memoryFormat';
import { getEditorMemoryUsage } from '../adapters/memoryUsage';
import { DisplayFormat, EditorMemoryUsage } from '../types';

const DEFAULT_REFRESH_INTERVAL_MS = 5000;
const MIN_REFRESH_INTERVAL_MS = 1000;
const MAX_REFRESH_INTERVAL_MS = 2 ** 31 - 1;
const STATUS_BAR_PRIORITY = 100;

export const buildStatusBarItem = (): StatusBarItem => {
  const item = window.createStatusBarItem(
    StatusBarAlignment.Right,
    STATUS_BAR_PRIORITY
  );
  item.command = 'memoryMonitor.refresh';
  return item;
};

export const getConfiguredRefreshIntervalMs = (): number => {
  const config = workspace.getConfiguration('memoryMonitor');
  const configured = config.get<number>('refreshIntervalMs');
  const interval =
    typeof configured === 'number' &&
    Number.isFinite(configured) &&
    configured <= MAX_REFRESH_INTERVAL_MS
      ? configured
      : DEFAULT_REFRESH_INTERVAL_MS;
  return Math.max(MIN_REFRESH_INTERVAL_MS, interval);
};

export const getConfiguredDisplayFormat = (): DisplayFormat => {
  const config = workspace.getConfiguration('memoryMonitor');
  return config.get<DisplayFormat>('displayFormat') ?? 'used/total';
};

export const renderMemoryUsage = (
  statusBarItem: StatusBarItem,
  { usedKb, processCount, systemTotalBytes }: EditorMemoryUsage
): void => {
  const displayFormat = getConfiguredDisplayFormat();
  statusBarItem.text = `$(pulse) ${formatMemoryStatus(usedKb, systemTotalBytes, displayFormat)}`;
  statusBarItem.tooltip = `Summed RSS/working set for this editor (${processCount} process(es)) vs. total system RAM. ` +
    'Shared pages may be counted more than once. Click to refresh.';
  statusBarItem.show();
};

export const refreshStatusBar = async (
  statusBarItem: StatusBarItem,
  readMemoryUsage: typeof getEditorMemoryUsage = getEditorMemoryUsage
): Promise<EditorMemoryUsage | undefined> => {
  try {
    const usage = await readMemoryUsage();
    renderMemoryUsage(statusBarItem, usage);
    return usage;
  } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : String(err);
    statusBarItem.text = '$(warning) mem?';
    statusBarItem.tooltip = `Could not read memory usage: ${errorMessage}`;
    statusBarItem.show();
    return undefined;
  }
};
