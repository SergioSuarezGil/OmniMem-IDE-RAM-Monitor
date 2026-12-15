'use strict';

const { reset, state } = require('./setup');

const { afterEach, beforeEach, test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const childProcess = require('node:child_process');
const os = require('node:os');
const path = require('node:path');
const { runCommand } = require('../out/adapters/processSnapshot');
const {
  buildStatusBarItem,
  getConfiguredRefreshIntervalMs,
  getConfiguredDisplayFormat,
  refreshStatusBar,
} = require('../out/ui/statusBar');
const { listInstalledExtensionFolders } = require('../out/adapters/extensionFolders');
const { reportDuplicateExtensions } = require('../out/ui/duplicates');
const { activate, deactivate } = require('../out/extension');

const temporaryDirectories = [];

beforeEach(reset);
afterEach(() => {
  while (temporaryDirectories.length > 0) {
    fs.rmSync(temporaryDirectories.pop(), { recursive: true, force: true });
  }
});

test('buildStatusBarItem creates a right-aligned status bar item', () => {
  const item = buildStatusBarItem();
  assert.equal(item.command, 'memoryMonitor.refresh');
  assert.equal(item.alignment, 2); // Right
});

test('configuration helpers return configured and default values', () => {
  state.config.refreshIntervalMs = 2500;
  state.config.displayFormat = 'compact';
  assert.equal(getConfiguredRefreshIntervalMs(), 2500);
  assert.equal(getConfiguredDisplayFormat(), 'compact');

  state.config = {};
  assert.equal(getConfiguredRefreshIntervalMs(), 5000);
  assert.equal(getConfiguredDisplayFormat(), 'used/total');
});

test('getConfiguredRefreshIntervalMs clamps short delays and uses the default for non-numeric values', () => {
  state.config.refreshIntervalMs = 0;
  assert.equal(getConfiguredRefreshIntervalMs(), 1000);

  state.config.refreshIntervalMs = -500;
  assert.equal(getConfiguredRefreshIntervalMs(), 1000);

  state.config.refreshIntervalMs = 'fast';
  assert.equal(getConfiguredRefreshIntervalMs(), 5000);

  state.config.refreshIntervalMs = 250;
  assert.equal(getConfiguredRefreshIntervalMs(), 1000);

  state.config.refreshIntervalMs = 10000;
  assert.equal(getConfiguredRefreshIntervalMs(), 10000);
});

test('getConfiguredRefreshIntervalMs rejects delays that overflow Node timers', () => {
  state.config.refreshIntervalMs = 2 ** 31;
  assert.equal(getConfiguredRefreshIntervalMs(), 5000);
});

test('listInstalledExtensionFolders returns subdirectories in a directory', async () => {
  const currentDir = path.resolve(__dirname, '..');
  const folders = await listInstalledExtensionFolders(currentDir);
  assert.ok(Array.isArray(folders));
  assert.ok(folders.includes('src'));
  assert.ok(folders.includes('test'));
});

test('reportDuplicateExtensions shows warning in development mode', async () => {
  const mockContext = {
    extensionMode: 1, // Development
    extensionPath: path.resolve(__dirname, '..'),
  };
  const mockChannel = {
    appendLine: () => {},
    show: () => {},
    clear: () => {},
  };
  await reportDuplicateExtensions(mockContext, mockChannel);
  assert.equal(state.warnings.length, 1);
});

test('reportDuplicateExtensions reports duplicate versions in production mode', async () => {
  const extensionsRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'omnimem-extensions-'));
  temporaryDirectories.push(extensionsRoot);
  fs.mkdirSync(path.join(extensionsRoot, 'example.tool-1.0.0'));
  fs.mkdirSync(path.join(extensionsRoot, 'example.tool-2.0.0'));
  const mockContext = {
    extensionMode: 2, // Production
    extensionPath: path.join(extensionsRoot, 'omnimem'),
  };
  const mockChannel = {
    lines: ['stale'],
    appendLine(line) { this.lines.push(line); },
    showCount: 0,
    show() { this.showCount += 1; },
    clear() { this.lines = []; },
  };
  await reportDuplicateExtensions(mockContext, mockChannel);
  assert.equal(mockChannel.showCount, 1);
  assert.match(mockChannel.lines.join('\n'), /example\.tool: 1\.0\.0, 2\.0\.0/);
});

test('reportDuplicateExtensions reports when no duplicates exist', async () => {
  const extensionsRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'omnimem-extensions-'));
  temporaryDirectories.push(extensionsRoot);
  fs.mkdirSync(path.join(extensionsRoot, 'example.tool-1.0.0'));
  await reportDuplicateExtensions(
    { extensionMode: 2, extensionPath: path.join(extensionsRoot, 'omnimem') },
    { appendLine() {}, show() {}, clear() {} }
  );
  assert.equal(state.information.length, 1);
});

test('reportDuplicateExtensions handles non-existent extension directory gracefully', async () => {
  const mockContext = {
    extensionMode: 2, // Production
    extensionPath: '/non/existent/directory/path/here',
  };
  const mockChannel = {
    appendLine: () => {},
    show: () => {},
    clear: () => {},
  };
  await reportDuplicateExtensions(mockContext, mockChannel);
  assert.equal(state.errors.length, 1);
  assert.match(state.errors[0], /Could not read/);
});

test('refreshStatusBar renders successful memory usage', async () => {
  const item = buildStatusBarItem();
  await refreshStatusBar(item, async () => ({ usedKb: 2 * 1024 * 1024, processCount: 4, systemTotalBytes: 16 * 1024 ** 3 }));
  assert.equal(item.text, '$(pulse) 2.0GB/16.0GB');
  assert.match(item.tooltip, /4 process\(es\)/);
  assert.equal(item.showCount, 1);
});

test('refreshStatusBar explains that summed process memory can include shared pages', async () => {
  const item = buildStatusBarItem();
  await refreshStatusBar(item, async () => ({ usedKb: 1024, processCount: 2, systemTotalBytes: 1024 ** 3 }));

  assert.match(item.tooltip, /RSS\/working set/);
  assert.match(item.tooltip, /Shared pages may be counted more than once/);
});

test('refreshStatusBar renders errors without throwing', async () => {
  const item = buildStatusBarItem();
  await refreshStatusBar(item, async () => { throw new Error('snapshot failed'); });
  assert.equal(item.text, '$(warning) mem?');
  assert.match(item.tooltip, /snapshot failed/);

  await refreshStatusBar(item, async () => { throw 'unknown failure'; });
  assert.match(item.tooltip, /unknown failure/);
});

test('refreshStatusBar recovers after a snapshot command times out', { timeout: 5000 }, async () => {
  const item = buildStatusBarItem();
  let commandError;
  await refreshStatusBar(item, () =>
    runCommand(process.execPath, ['-e', 'setInterval(() => {}, 1000)'], 100).catch((error) => {
      commandError = error;
      throw error;
    })
  );
  assert.equal(commandError?.killed, true);
  assert.equal(item.text, '$(warning) mem?');

  await refreshStatusBar(item, async () => ({ usedKb: 1024 ** 2, processCount: 1, systemTotalBytes: 8 * 1024 ** 3 }));
  assert.equal(item.text, '$(pulse) 1.0GB/8.0GB');
});

test('activate registers commands, config listeners, and status bar', async () => {
  const subscriptions = [];
  const mockContext = {
    subscriptions,
    extensionMode: 2, // Production
    extensionPath: path.resolve(__dirname, '..'),
  };
  activate(mockContext);
  assert.equal(state.configurationListeners.length, 1);
  assert.ok(state.commands.has('memoryMonitor.refresh'));
  assert.ok(state.commands.has('memoryMonitor.checkDuplicateExtensions'));

  state.config.refreshIntervalMs = 3000;
  state.configurationListeners[0]({
    affectsConfiguration: (key) => key === 'memoryMonitor.refreshIntervalMs' || key === 'memoryMonitor.displayFormat',
  });
  state.commands.get('memoryMonitor.refresh')();
  await state.commands.get('memoryMonitor.checkDuplicateExtensions')();

  assert.ok(subscriptions.length > 0);
  subscriptions.forEach((s) => s && typeof s.dispose === 'function' && s.dispose());
  deactivate();
});

test('manual refresh skips an active capture and resumes after it completes', async (t) => {
  const snapshot = process.platform === 'win32'
    ? JSON.stringify({ ExecutablePath: process.execPath, WorkingSetSize: 1024 ** 3 })
    : `PID RSS COMMAND\n1 1048576 ${process.execPath}`;
  let completeCapture;
  const execute = t.mock.method(childProcess, 'execFile', (_file, _args, _options, callback) => {
    completeCapture = () => callback(null, snapshot);
  });
  const subscriptions = [];
  t.after(() => subscriptions.forEach((subscription) => subscription.dispose()));

  activate({ subscriptions });
  const refresh = state.commands.get('memoryMonitor.refresh');
  await refresh();
  assert.equal(execute.mock.callCount(), 1);

  completeCapture();
  await new Promise(setImmediate);

  const nextRefresh = refresh();
  assert.equal(execute.mock.callCount(), 2);
  completeCapture();
  await nextRefresh;
  assert.match(state.statusBarItems[0].text, /^\$\(pulse\) 1\.0GB\//);
});

test('configuration changes outside OmniMem do not request a new snapshot', async (t) => {
  const snapshot = process.platform === 'win32' ? '[]' : 'PID RSS COMMAND';
  const execute = t.mock.method(childProcess, 'execFile', (_file, _args, _options, callback) => {
    callback(null, snapshot);
  });
  const subscriptions = [];
  t.after(() => subscriptions.forEach((subscription) => subscription.dispose()));
  activate({ subscriptions });
  await new Promise(setImmediate);

  state.configurationListeners[0]({ affectsConfiguration: () => false });

  assert.equal(execute.mock.callCount(), 1);
});

function activateWithControlledCapture(t) {
  const snapshot = process.platform === 'win32'
    ? JSON.stringify({ ExecutablePath: process.execPath, WorkingSetSize: 1024 ** 3 })
    : `PID RSS COMMAND\n1 1048576 ${process.execPath}`;
  let complete;
  const execute = t.mock.method(childProcess, 'execFile', (_file, _args, _options, callback) => {
    complete = callback;
  });
  const subscriptions = [];
  t.after(() => subscriptions.forEach((subscription) => subscription.dispose()));
  activate({ subscriptions });

  return {
    execute,
    item: state.statusBarItems[0],
    refresh: state.commands.get('memoryMonitor.refresh'),
    completeCapture: (error = null) => complete(error, snapshot),
  };
}

function changeDisplayFormat(format) {
  state.config.displayFormat = format;
  state.configurationListeners[0]({
    affectsConfiguration: (key) => key === 'memoryMonitor.displayFormat',
  });
}

test('changing only the display format reuses the current measurement', async (t) => {
  const { execute, item, completeCapture } = activateWithControlledCapture(t);
  completeCapture();
  await new Promise(setImmediate);

  changeDisplayFormat('usedOnly');

  assert.equal(item.text, '$(pulse) 1.0GB');
  assert.equal(execute.mock.callCount(), 1);
});

test('the first measurement uses the format selected while capture was pending', async (t) => {
  const { execute, item, completeCapture } = activateWithControlledCapture(t);

  changeDisplayFormat('usedOnly');
  completeCapture();
  await new Promise(setImmediate);

  assert.equal(item.text, '$(pulse) 1.0GB');
  assert.equal(execute.mock.callCount(), 1);
});

test('changing the display format preserves the warning from a failed refresh', async (t) => {
  const { execute, item, refresh, completeCapture } = activateWithControlledCapture(t);
  completeCapture();
  await new Promise(setImmediate);
  const failedRefresh = refresh();
  completeCapture(Object.assign(new Error('capture timed out'), { killed: true }));
  await failedRefresh;

  changeDisplayFormat('usedOnly');

  assert.equal(item.text, '$(warning) mem?');
  assert.match(item.tooltip, /capture timed out/);
  assert.equal(execute.mock.callCount(), 2);
});
