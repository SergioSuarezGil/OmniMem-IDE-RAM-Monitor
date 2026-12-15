# OmniMem architecture

The extension runs inside a Node.js extension host. The host supplies the executable path and the machine whose memory is measured.

## Refresh flow

1. `src/extension.ts` registers commands, owns the timer and skips overlapping refresh requests. Format changes reuse the displayed measurement when available. VS Code disposes the registered resources on shutdown.
2. `src/ui/statusBar.ts` reads display settings and renders usage or the latest error.
3. `src/adapters/memoryUsage.ts` combines a process snapshot with the executable path and total RAM. A malformed snapshot or zero matches produces an error.
4. `src/adapters/processSnapshot.ts` runs PowerShell or ps. Linux can fall back to procfs. A timed-out walk stops scheduling reads and holds its lock until pending reads settle.
5. `src/domain/processMatching.ts` aggregates matching processes. `src/domain/memoryFormat.ts` formats the result. Both operate on supplied values.

## Duplicate scan

The command in `src/extension.ts` returns the promise from `src/ui/duplicates.ts`. The UI checks the extension mode and resolves the installation directory. The adapter in `src/adapters/extensionFolders.ts` lists directories asynchronously. `src/domain/extensions.ts` parses folder names and groups distinct versions.

## Adding a host or capture method

Start with a synthetic snapshot that captures the new process layout. Cover a matching process, an unrelated command that mentions the path, and a missing match in `test/lib.test.js`. Keep OS calls in adapters and VS Code calls in the UI or activation module. Test capture failures in `test/system.test.js`.

Run `npm test` and `npm run package`. Install the VSIX in an isolated profile, confirm activation, check that the status bar reports positive memory usage and run both OmniMem commands. Record the editor build, underlying VS Code API version, OS and CPU architecture alongside the checks performed.

Open two different editors at the same time and compare the matched processes with the system process list. Check that each reading includes processes from its own executable or app bundle. Repeat with multiple windows of the same editor to verify the documented application-wide scope. For remote hosts, record which machine runs the extension host and check whether unrelated sessions share its executable.
