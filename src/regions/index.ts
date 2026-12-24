// SPDX-License-Identifier: GPL-3.0-or-later

import { REGION_BE_BRU } from './be-bru';
import { REGION_BE_WAL } from './be-wal';
import { REGION_FR } from './fr';
import type { RegionConfig, RegionId } from './types';

export * from './types';

export const REGIONS: Record<RegionId, RegionConfig> = {
  fr: REGION_FR,
  'be-wal': REGION_BE_WAL,
  'be-bru': REGION_BE_BRU,
};

export const REGION_LIST: RegionConfig[] = [REGION_FR, REGION_BE_WAL, REGION_BE_BRU];

export const DEFAULT_REGION_ID: RegionId = 'fr';

export function getRegion(id?: RegionId): RegionConfig {
  return (id && REGIONS[id]) || REGION_FR;
}

export function isRegionId(value: string | null | undefined): value is RegionId {
  return value === 'fr' || value === 'be-wal' || value === 'be-bru';
}
