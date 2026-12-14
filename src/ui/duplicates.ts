'use strict';

import { ExtensionMode, window, type ExtensionContext, type OutputChannel } from 'vscode';
import { dirname } from 'path';
import { listInstalledExtensionFolders } from '../adapters/extensionFolders';
import { findDuplicateExtensions } from '../domain/extensions';

export const reportDuplicateExtensions = async (
  extensionContext: ExtensionContext,
  outputChannel: OutputChannel
): Promise<void> => {
  if (extensionContext.extensionMode === ExtensionMode.Development) {
    window.showWarningMessage(
      'OmniMem is running in Development mode. Extension duplicate scanning requires the extension to be installed in the editor extensions directory.'
    );
    return;
  }

  const extensionsRoot = dirname(extensionContext.extensionPath);

  let folders: string[];
  try {
    folders = await listInstalledExtensionFolders(extensionsRoot);
  } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : String(err);
    window.showErrorMessage(`Could not read ${extensionsRoot}: ${errorMessage}`);
    return;
  }

  const duplicates = findDuplicateExtensions(folders);
  if (duplicates.length === 0) {
    window.showInformationMessage('No duplicate extensions with different versions were found.');
    return;
  }

  outputChannel.clear();
  outputChannel.appendLine(`Extensions with multiple versions installed in ${extensionsRoot}:`);
  duplicates.forEach((dup) => outputChannel.appendLine(`  - ${dup.id}: ${dup.versions.join(', ')}`));
  outputChannel.show();
};
