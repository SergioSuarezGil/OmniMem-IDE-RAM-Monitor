'use strict';

import { totalmem } from 'os';
import { summarizeProcessSnapshot } from '../domain/processMatching';
import { getProcessSnapshot } from './processSnapshot';
import { ProcessSnapshot, EditorMemoryUsage } from '../types';

export const getEditorMemoryUsage = async (
  readSnapshot: () => Promise<ProcessSnapshot> = getProcessSnapshot,
  execPath: string = process.execPath,
  totalMemory: () => number = totalmem
): Promise<EditorMemoryUsage> => {
  const snapshot = await readSnapshot();
  const { totalKb, matched, parseError } = summarizeProcessSnapshot(
    snapshot.platform,
    execPath,
    snapshot.raw
  );
  if (parseError) throw new Error('could not parse the process snapshot (invalid process data from PowerShell)');
  if (matched === 0) throw new Error('no editor processes matched');
  return {
    usedKb: totalKb,
    processCount: matched,
    systemTotalBytes: totalMemory(),
  };
};
