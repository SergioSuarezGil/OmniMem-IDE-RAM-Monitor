'use strict';

import { readdir } from 'node:fs/promises';

export const listInstalledExtensionFolders = async (extensionsRoot: string): Promise<string[]> => {
  const entries = await readdir(extensionsRoot, { withFileTypes: true });
  return entries.filter((entry) => entry.isDirectory()).map((entry) => entry.name);
};
