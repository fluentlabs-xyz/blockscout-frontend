// SPDX-License-Identifier: LicenseRef-Blockscout

import React from 'react';

import type { NavItemInternal, NavItem, NavGroupItem } from './types';

import { layerLabels } from 'src/features/rollup/common/utils/layer';

import config from 'src/config';
import { getFeaturePayload } from 'src/config/utils/features';
import { useRouter } from 'src/shared/router/useRouter';

import { rightLineArrow } from 'src/toolkit/utils/htmlEntities';

const rollupFeature = config.features.rollup;

interface ReturnType {
  mainNavItems: Array<NavItem | NavGroupItem>;
  accountNavItems: Array<NavItem>;
}

export function isGroupItem(item: NavItem | NavGroupItem): item is NavGroupItem {
  return 'subItems' in item;
}

export function isInternalItem(item: NavItem): item is NavItemInternal {
  return 'nextRoute' in item;
}

function getBlockchainNavItems(pathname: string, tab: string | Array<string> | undefined) {
  let blockchainNavItems: Array<NavItem> | Array<Array<NavItem>> = [];

  const topAccounts: NavItem | null = !config.slices.address.hiddenViews?.top_accounts ? {
    text: 'Top accounts',
    nextRoute: { pathname: '/accounts' as const },
    icon: 'top-accounts',
    isActive: pathname === '/accounts',
  } : null;
  const blocks: NavItem | null = {
    text: 'Blocks',
    nextRoute: { pathname: '/blocks' as const },
    icon: 'navigation/block',
    isActive: pathname === '/blocks' || pathname === '/block/[height_or_hash]' || pathname === '/chain/[chain_slug_or_id]/block/[height_or_hash]',
  };
  const txs: NavItem | null = {
    text: 'Transactions',
    nextRoute: { pathname: '/txs' as const },
    icon: 'transactions',
    isActive:
      // sorry, but this is how it was designed
      (pathname === '/txs' && (!config.features.zetachain.isEnabled || !tab || !tab.includes('cctx'))) ||
      pathname === '/tx/[hash]' ||
      pathname === '/chain/[chain_slug_or_id]/tx/[hash]',
  };
  const cctxs: NavItem | null = config.features.zetachain.isEnabled ? {
    text: 'Cross-chain transactions',
    nextRoute: { pathname: '/txs' as const, query: { tab: 'cctx' } },
    icon: 'interop',
    isActive: pathname === '/cc/tx/[hash]' || (pathname === '/txs' && tab?.includes('cctx')),
  } : null;
  const operations: NavItem | null = config.features.tac.isEnabled ? {
    text: 'Operations',
    nextRoute: { pathname: '/operations' as const },
    icon: 'operation',
    isActive: pathname === '/operations' || pathname === '/operation/[id]',
  } : null;
  const internalTxs: NavItem | null = config.slices.internalTx.isEnabled ? {
    text: 'Internal transactions',
    nextRoute: { pathname: '/internal-txs' as const },
    icon: 'internal_txns',
    isActive: pathname === '/internal-txs',
  } : null;
  const userOps: NavItem | null = config.features.userOps.isEnabled ? {
    text: 'User operations',
    nextRoute: { pathname: '/ops' as const },
    icon: 'navigation/user_op',
    isActive: pathname === '/ops' || pathname === '/op/[hash]' || pathname === '/chain/[chain_slug_or_id]/op/[hash]',
  } : null;

  const verifiedContracts: NavItem | null =
   {
     text: 'Verified contracts',
     nextRoute: { pathname: '/verified-contracts' as const },
     icon: 'verified',
     isActive: pathname === '/verified-contracts',
   };
  const runtimeUpgrades: NavItem = {
    text: 'Runtime upgrades',
    nextRoute: { pathname: '/runtime-upgrades' as const },
    icon: 'operation',
    isActive: pathname === '/runtime-upgrades',
  };
  const nameLookup = config.features.nameServices?.isEnabled ? {
    text: 'Name services lookup',
    nextRoute: { pathname: '/name-services' as const },
    icon: 'ENS',
    isActive:
      pathname.startsWith('/name-services'),
  } : null;
  const validators = config.features.validators.isEnabled ? {
    text: 'Validators',
    nextRoute: { pathname: '/validators' as const },
    icon: 'validator',
    isActive: pathname === '/validators' || pathname === '/validators/[id]',
  } : null;
  const rollupDeposits = {
    text: `Deposits (${ layerLabels.parent }${ rightLineArrow }${ layerLabels.current })`,
    nextRoute: { pathname: '/deposits' as const },
    icon: 'navigation/deposits',
    isActive: pathname === '/deposits',
  };
  const rollupWithdrawals = {
    text: `Withdrawals (${ layerLabels.current }${ rightLineArrow }${ layerLabels.parent })`,
    nextRoute: { pathname: '/withdrawals' as const },
    icon: 'navigation/withdrawals',
    isActive: pathname === '/withdrawals',
  };
  const rollupTxnBatches = {
    text: 'Txn batches',
    nextRoute: { pathname: '/batches' as const },
    icon: 'txn_batches',
    isActive: pathname === '/batches',
  };
  const rollupOutputRoots = {
    text: 'Output roots',
    nextRoute: { pathname: '/output-roots' as const },
    icon: 'output_roots',
    isActive: pathname === '/output-roots',
  };
  const rollupDisputeGames = getFeaturePayload(config.features.rollup)?.faultProofSystemEnabled ? {
    text: 'Dispute games',
    nextRoute: { pathname: '/dispute-games' as const },
    icon: 'games',
    isActive: pathname === '/dispute-games',
  } : null;
  const epochs = config.features.celo.isEnabled ? {
    text: 'Epochs',
    nextRoute: { pathname: '/epochs' as const },
    icon: 'hourglass',
    isActive: pathname.startsWith('/epochs'),
  } : null;

  const rollupFeature = config.features.rollup;

  const buildGroups = () => {
    const rollupInteropMessages = rollupFeature.isEnabled && rollupFeature.interopEnabled ? {
      text: 'Interop messages',
      nextRoute: { pathname: '/interop-messages' as const },
      icon: 'interop',
      isActive: pathname === '/interop-messages',
    } : null;

    if (rollupFeature.isEnabled && (
      rollupFeature.type === 'optimistic' ||
      rollupFeature.type === 'arbitrum' ||
      rollupFeature.type === 'scroll' || rollupFeature.type === 'fluent'
    )) {
      blockchainNavItems = [
        [
          txs,
          internalTxs,
          rollupDeposits,
          rollupWithdrawals,
          rollupInteropMessages,
        ].filter(Boolean),
        [
          blocks,
          rollupTxnBatches,
          rollupDisputeGames,
          rollupFeature.outputRootsEnabled ? rollupOutputRoots : undefined,
        ].filter(Boolean),
        [
          userOps,
          topAccounts,
          validators,
          verifiedContracts,
        ].filter(Boolean) as Array<NavItem>,
        [
          runtimeUpgrades,

          nameLookup,
        ].filter(Boolean) as Array<NavItem>,
      ];
    } else if (rollupFeature.isEnabled && rollupFeature.type === 'shibarium') {
      blockchainNavItems = [
        [
          txs,
          internalTxs,
          rollupDeposits,
          rollupWithdrawals,
        ].filter(Boolean),
        [
          blocks,
          userOps,
          topAccounts,
          verifiedContracts,
          runtimeUpgrades,
          nameLookup,
        ].filter(Boolean) as Array<NavItem>,
      ];
    } else if (rollupFeature.isEnabled && rollupFeature.type === 'zkSync') {
      blockchainNavItems = [
        [
          txs,
          internalTxs,
          userOps,
          blocks,
          rollupTxnBatches,
        ].filter(Boolean),
        [
          topAccounts,
          validators,
          verifiedContracts,
          runtimeUpgrades,
          nameLookup,
        ].filter(Boolean) as Array<NavItem>,
      ];
    } else {
      blockchainNavItems = [
        txs,
        operations,
        internalTxs,
        cctxs,
        userOps,
        blocks,
        epochs,
        topAccounts,
        validators,
        verifiedContracts,
        runtimeUpgrades,
        nameLookup,
        ...(config.features.beaconChain.isEnabled ? [
          {
            text: 'Deposits',
            nextRoute: { pathname: '/deposits' as const },
            icon: 'navigation/deposits',
            isActive: pathname === '/deposits',
          },
          {
            text: 'Withdrawals',
            nextRoute: { pathname: '/withdrawals' as const },
            icon: 'navigation/withdrawals',
            isActive: pathname === '/withdrawals',
          },
        ] : []),
      ].filter(Boolean) as Array<NavItem>;
    }

    return blockchainNavItems;
  };

  return buildGroups();
}

export default function useNavItems(): ReturnType {
  const router = useRouter();
  const pathname = router.pathname;
  const query = router.query;
  const tab = query.tab;

  return React.useMemo(() => {
    const blockchainNavItems = getBlockchainNavItems(pathname, tab);

    const tokensNavItems = [
      {
        text: 'Tokens',
        nextRoute: { pathname: '/tokens' as const },
        icon: 'token',
        isActive: pathname === '/tokens' || pathname.startsWith('/token/'),
      },
      {
        text: 'Token transfers',
        nextRoute: { pathname: '/token-transfers' as const },
        icon: 'token-transfers',
        isActive: pathname === '/token-transfers',
      },
      config.features.dexPools.isEnabled && {
        text: 'DEX tracker',
        nextRoute: { pathname: '/pools' as const },
        icon: 'dex-tracker',
        isActive: pathname === '/pools' || pathname.startsWith('/pool/'),
      },
    ].filter(Boolean);

    const statsNavItem: NavGroupItem | null = (() => {
      const megaEthFeature = config.features.megaEth;

      const items = [
        config.features.stats.isEnabled && {
          text: 'Chain stats',
          nextRoute: { pathname: '/stats' as const },
          icon: 'navigation/chain_stats',
          isActive: pathname.startsWith('/stats'),
        },
        config.features.multichain.isEnabled && {
          text: 'Ecosystems',
          nextRoute: { pathname: '/ecosystems' as const },
          icon: 'navigation/ecosystems',
          isActive: pathname.startsWith('/ecosystems'),
        },
        megaEthFeature.isEnabled && megaEthFeature.socketUrl.metrics && {
          text: 'Uptime',
          nextRoute: { pathname: '/uptime' as const },
          icon: 'navigation/uptime',
          isActive: pathname.startsWith('/uptime'),
        },
        config.features.hotContracts.isEnabled && {
          text: 'Hot contracts',
          nextRoute: { pathname: '/hot-contracts' as const },
          icon: 'navigation/hot_contracts',
          isActive: pathname.startsWith('/hot-contracts'),
        },
        config.features.gasTracker.isEnabled && {
          text: 'Gas tracker',
          nextRoute: { pathname: '/gas-tracker' as const },
          icon: 'navigation/gas_tracker',
          isActive: pathname.startsWith('/gas-tracker'),
        },
        config.features.crossChainTxs.isEnabled && !config.features.multichain.isEnabled && {
          text: 'ICTT users',
          nextRoute: { pathname: '/ictt-users' as const },
          icon: 'navigation/ictt_users',
          isActive: pathname.startsWith('/ictt-users'),
        },
      ].filter(Boolean);

      if (items.length === 0) {
        return null;
      }

      return {
        text: 'Charts & stats',
        nextRoute: { pathname: '/stats' as const },
        icon: 'navigation/stats',
        isActive: items.some(item => isInternalItem(item) && item.isActive),
        subItems: items,
      };
    })();

    const apiNavItem: NavItem | null = (() => {
      const feature = getFeaturePayload(config.features.apiDocs);

      if (!feature) {
        return null;
      }

      if (feature.mode === 'external') {
        return {
          text: 'API',
          url: feature.url,
          icon: 'navigation/api_docs',
        };
      }

      return {
        text: 'API',
        nextRoute: { pathname: '/api-docs' as const },
        icon: 'navigation/api_docs',
        isActive: pathname.startsWith('/api-docs'),
      };
    })();

    const otherNavItems: Array<NavItem> | Array<Array<NavItem>> = [
      config.features.multichain.isEnabled ? {
        text: 'Verify contract',
        // TODO @tom2drum adjust URL to Vera
        url: 'https://vera.blockscout.com',
      } : {
        text: 'Verify contract',
        nextRoute: { pathname: '/contract-verification' as const },
        isActive: pathname.startsWith('/contract-verification'),
      },
      getFeaturePayload(config.features.addressMetadata)?.isTagSubmitionEnabled && {
        text: 'Submit public tag',
        nextRoute: { pathname: '/public-tags/submit' as const },
        isActive: pathname.startsWith('/public-tags/submit'),
      },
      rollupFeature.isEnabled && rollupFeature.type === 'arbitrum' && {
        text: 'Txn withdrawals',
        nextRoute: { pathname: '/txn-withdrawals' as const },
        isActive: pathname.startsWith('/txn-withdrawals'),
      },
      ...config.shell.navigation.otherLinks,
    ].filter(Boolean);

    const mainNavItems: ReturnType['mainNavItems'] = [
      {
        text: 'Blockchain',
        icon: 'globe-b',
        isActive: blockchainNavItems.flat().some(item => isInternalItem(item) && item.isActive),
        subItems: blockchainNavItems,
      },
      {
        text: 'Tokens',
        icon: 'token',
        isActive: tokensNavItems.flat().some(item => isInternalItem(item) && item.isActive),
        subItems: tokensNavItems,
      },
      config.features.marketplace.isEnabled ? {
        text: 'DApps',
        nextRoute: { pathname: '/apps' as const },
        icon: 'apps',
        isActive: pathname.startsWith('/app'),
      } : null,
      statsNavItem,
      apiNavItem,
      {
        text: 'Other',
        icon: 'gear',
        isActive: otherNavItems.flat().some(item => isInternalItem(item) && item.isActive),
        subItems: otherNavItems,
      },
    ].filter(Boolean);

    const accountNavItems: ReturnType['accountNavItems'] = [
      {
        text: 'Watch list',
        nextRoute: { pathname: '/account/watchlist' as const },
        icon: 'watchlist',
        isActive: pathname === '/account/watchlist',
      },
      {
        text: 'Private tags',
        nextRoute: { pathname: '/account/tag-address' as const },
        icon: 'privattags',
        isActive: pathname === '/account/tag-address',
      },
      {
        text: 'API keys',
        nextRoute: { pathname: '/account/api-key' as const },
        icon: 'API',
        isActive: pathname === '/account/api-key',
      },
      {
        text: 'Custom ABI',
        nextRoute: { pathname: '/account/custom-abi' as const },
        icon: 'ABI',
        isActive: pathname === '/account/custom-abi',
      },
      getFeaturePayload(config.features.account)?.verifiedAddresses?.isEnabled && {
        text: 'Verified addrs',
        nextRoute: { pathname: '/account/verified-addresses' as const },
        icon: 'verified',
        isActive: pathname === '/account/verified-addresses',
      },
    ].filter(Boolean);

    return { mainNavItems, accountNavItems };
  }, [ pathname, tab ]);
}
