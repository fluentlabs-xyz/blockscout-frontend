// SPDX-License-Identifier: LicenseRef-Blockscout

import type { RollupType } from 'src/features/rollup/common/types/config';
import type { NetworkVerificationType, NetworkVerificationTypeEnvs } from 'src/slices/chain/verification-type/types/config';

import {
  DEVNET_RPC_URL, FLUENT_DEVNET_CHAIN_ID, DEVNET_NETWORK_NATIVE_CURRENCY,
  MAINNET_RPC_URL, FLUENT_MAINNET_CHAIN_ID, MAINNET_NETWORK_NATIVE_CURRENCY,
  TESTNET_RPC_URL, FLUENT_TESTNET_CHAIN_ID, TESTNET_NETWORK_NATIVE_CURRENCY,
} from 'src/config/fluent';
import { getEnvValue, getExternalAssetFilePath, parseEnvJson } from 'src/config/utils/envs';

import { urlValidator } from 'src/toolkit/components/forms/validators/url';

const DEFAULT_CURRENCY_DECIMALS = 18;
const fluentChain = getEnvValue('NEXT_PUBLIC_CHAIN') || 'devnet';
const preset = (() => {
  if (fluentChain === 'mainnet') {
    return { id: FLUENT_MAINNET_CHAIN_ID, name: 'Fluent', currency: MAINNET_NETWORK_NATIVE_CURRENCY, rpc: MAINNET_RPC_URL };
  }
  if (fluentChain === 'testnet') {
    return { id: FLUENT_TESTNET_CHAIN_ID, name: 'Fluent Testnet', currency: TESTNET_NETWORK_NATIVE_CURRENCY, rpc: TESTNET_RPC_URL };
  }
  return { id: FLUENT_DEVNET_CHAIN_ID, name: 'Fluent Devnet', currency: DEVNET_NETWORK_NATIVE_CURRENCY, rpc: DEVNET_RPC_URL };
})();

const rollupType = getEnvValue('NEXT_PUBLIC_ROLLUP_TYPE') as RollupType;

const verificationType: NetworkVerificationType = (() => {
  if (rollupType === 'arbitrum') {
    return 'posting';
  }
  return getEnvValue('NEXT_PUBLIC_NETWORK_VERIFICATION_TYPE') as NetworkVerificationTypeEnvs || 'mining';
})();

const rpcUrls = (() => {
  const envValue = getEnvValue('NEXT_PUBLIC_NETWORK_RPC_URL') ?? preset.rpc;
  const isUrl = urlValidator()(envValue);

  if (envValue && isUrl === true) {
    return [ envValue ];
  }

  const parsedValue = parseEnvJson<Array<string>>(envValue);

  return Array.isArray(parsedValue) ? parsedValue : [];
})();

const chain = Object.freeze({
  id: getEnvValue('NEXT_PUBLIC_NETWORK_ID') || String(preset.id),
  isFluent: Boolean(getEnvValue('NEXT_PUBLIC_CHAIN')) || rollupType === 'fluent' ||
    [ FLUENT_DEVNET_CHAIN_ID, FLUENT_MAINNET_CHAIN_ID, FLUENT_TESTNET_CHAIN_ID ].includes(Number(getEnvValue('NEXT_PUBLIC_NETWORK_ID') || preset.id)),
  name: getEnvValue('NEXT_PUBLIC_NETWORK_NAME') || preset.name,
  shortName: getEnvValue('NEXT_PUBLIC_NETWORK_SHORT_NAME') || preset.name,
  currency: {
    name: getEnvValue('NEXT_PUBLIC_NETWORK_CURRENCY_NAME') || preset.currency.name,
    weiName: getEnvValue('NEXT_PUBLIC_NETWORK_CURRENCY_WEI_NAME'),
    gweiName: getEnvValue('NEXT_PUBLIC_NETWORK_CURRENCY_GWEI_NAME'),
    symbol: getEnvValue('NEXT_PUBLIC_NETWORK_CURRENCY_SYMBOL') || preset.currency.symbol,
    decimals: Number(getEnvValue('NEXT_PUBLIC_NETWORK_CURRENCY_DECIMALS')) || preset.currency.decimals || DEFAULT_CURRENCY_DECIMALS,
    isPriceHidden: getEnvValue('NEXT_PUBLIC_HIDE_NATIVE_COIN_PRICE') === 'true' ? true : false,
  },
  secondaryCoin: {
    symbol: getEnvValue('NEXT_PUBLIC_NETWORK_SECONDARY_COIN_SYMBOL'),
  },
  logo: {
    'default': getExternalAssetFilePath('NEXT_PUBLIC_NETWORK_LOGO') || '/static/fluentLogo.svg',
    dark: getExternalAssetFilePath('NEXT_PUBLIC_NETWORK_LOGO_DARK') || '/static/fluentLogo.svg',
  },
  icon: {
    'default': getExternalAssetFilePath('NEXT_PUBLIC_NETWORK_ICON') || '/static/fluentIcon.svg',
    dark: getExternalAssetFilePath('NEXT_PUBLIC_NETWORK_ICON_DARK') || '/static/fluentIcon.svg',
  },
  rpcUrls,
  isTestnet: getEnvValue('NEXT_PUBLIC_IS_TESTNET') ? getEnvValue('NEXT_PUBLIC_IS_TESTNET') === 'true' : fluentChain !== 'mainnet',
  isProApiSupported: getEnvValue('NEXT_PUBLIC_PRO_API_SUPPORTED') === 'true',
  verificationType,
  indexingStatus: {
    blocks: {
      isHidden: getEnvValue('NEXT_PUBLIC_HIDE_INDEXING_ALERT_BLOCKS') === 'true' ? true : false,
    },
    intTxs: {
      isHidden: getEnvValue('NEXT_PUBLIC_HIDE_INDEXING_ALERT_INT_TXS') === 'true' ? true : false,
    },
  },
  hasMultipleGasCurrencies: getEnvValue('NEXT_PUBLIC_NETWORK_MULTIPLE_GAS_CURRENCIES') === 'true',
});

export default chain;
