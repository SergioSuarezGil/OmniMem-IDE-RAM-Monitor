'use strict';

import { DisplayFormat } from '../types';

const BYTES_PER_KB = 1024;
const BYTES_PER_GB = 1024 ** 3;
const GB_DECIMAL_PLACES = 1;

/**
 * Formats memory usage for the status bar based on the chosen displayFormat.
 * Supported formats:
 *  - 'used/total' (default): "1.5GB/16.0GB"
 *  - 'usedOnly': "1.5GB"
 *  - 'percentage': "9.4%"
 *  - 'compact': "1.5GB (9%)"
 *
 * `usedKb` is RSS in KB (as returned by the summarize* functions);
 * `systemTotalBytes` is typically `os.totalmem()`.
 */
export const formatMemoryStatus = (
  usedKb: number,
  systemTotalBytes: number,
  displayFormat: DisplayFormat = 'used/total'
): string => {
  const usedGb = (usedKb * BYTES_PER_KB) / BYTES_PER_GB;
  const totalGb = systemTotalBytes / BYTES_PER_GB;
  const percentage = totalGb > 0 ? (usedGb / totalGb) * 100 : 0;

  switch (displayFormat) {
    case 'usedOnly':
      return `${usedGb.toFixed(GB_DECIMAL_PLACES)}GB`;
    case 'percentage':
      return `${percentage.toFixed(1)}%`;
    case 'compact':
      return `${usedGb.toFixed(GB_DECIMAL_PLACES)}GB (${percentage.toFixed(0)}%)`;
    case 'used/total':
    default:
      return `${usedGb.toFixed(GB_DECIMAL_PLACES)}GB/${totalGb.toFixed(GB_DECIMAL_PLACES)}GB`;
  }
};
