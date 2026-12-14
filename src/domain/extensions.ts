'use strict';

import { ExtensionFolderInfo, DuplicateExtension } from '../types';

const EXTENSION_FOLDER_PATTERN =
  /^(.+)-(\d+\.\d+\.\d+(?:-[\w.]+)?)(?:-(?:darwin|linux|win32|alpine)-[\w]+|-universal|-web)?$/;

/**
 * Splits an extension folder name (e.g. "publisher.name-1.2.3" or
 * "publisher.name-1.2.3-darwin-arm64") into { id, version }. Returns null if
 * the folder name doesn't look like an installed extension.
 */
export const parseExtensionFolderName = (folderName: string): ExtensionFolderInfo | null => {
  const match = folderName.match(EXTENSION_FOLDER_PATTERN);
  if (!match) return null;
  const [, id, version] = match;
  return { id, version };
};

/**
 * Compares two version strings segment by segment (split on "." and "-"),
 * comparing numerically when both segments are numeric and lexically
 * otherwise. Good enough for sorting extension versions for display; not a
 * full semver spec implementation.
 */
export const compareVersions = (versionA: string, versionB: string): number => {
  const segmentsA = versionA.split(/[.-]/);
  const segmentsB = versionB.split(/[.-]/);
  const segmentCount = Math.max(segmentsA.length, segmentsB.length);

  for (let index = 0; index < segmentCount; index += 1) {
    const segmentA = segmentsA[index] ?? '';
    const segmentB = segmentsB[index] ?? '';
    const numberA = Number(segmentA);
    const numberB = Number(segmentB);
    const bothNumeric = segmentA !== '' && segmentB !== '' && !Number.isNaN(numberA) && !Number.isNaN(numberB);
    const comparison = bothNumeric ? numberA - numberB : segmentA.localeCompare(segmentB);
    if (comparison !== 0) return comparison;
  }
  return 0;
};

/**
 * Groups extension folder names by id (publisher.name) and returns the ones
 * that have more than one distinct version installed on disk.
 */
export const findDuplicateExtensions = (folderNames: string[]): DuplicateExtension[] => {
  const versionsById = folderNames.reduce<Map<string, Set<string>>>((acc, folderName) => {
    const parsed = parseExtensionFolderName(folderName);
    if (!parsed) return acc;
    const existingVersions = acc.get(parsed.id) ?? new Set();
    existingVersions.add(parsed.version);
    acc.set(parsed.id, existingVersions);
    return acc;
  }, new Map());

  return [...versionsById.entries()]
    .filter(([, versions]) => versions.size > 1)
    .map(([id, versions]) => ({ id, versions: [...versions].sort(compareVersions) }))
    .sort((a, b) => a.id.localeCompare(b.id));
};
