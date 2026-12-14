// SPDX-License-Identifier: LicenseRef-Blockscout

import config from 'src/config';
import type { Unit } from 'src/shared/values/entity/utils';

const weiName = config.chain.currency.weiName || 'wei';

export const currencyUnits: Record<Unit, string> = {
  wei: weiName,
  gwei: `G${ weiName }`,
  ether: config.chain.currency.symbol || 'ETH',
};
