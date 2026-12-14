// SPDX-License-Identifier: LicenseRef-Blockscout

import type { NextPage } from 'next';
import dynamic from 'next/dynamic';
import React from 'react';

import PageNextJs from 'src/server/PageNextJs';

import config from 'src/config';

const rollupFeature = config.features.rollup;
const beaconChainFeature = config.features.beaconChain;

const rollupLoaders = {
  optimistic: () => import('src/features/rollup/optimism/pages/withdrawals/OptimisticL2Withdrawals'),
  arbitrum: () => import('src/features/rollup/arbitrum/pages/withdrawals/ArbitrumL2Withdrawals'),
  shibarium: () => import('src/features/rollup/shibarium/pages/withdrawals/ShibariumWithdrawals'),
  scroll: () => import('src/features/rollup/scroll/pages/withdrawals/ScrollL2Withdrawals'),
  fluent: () => import('src/features/rollup/fluent/pages/FluentL2Withdrawals'),
};

const Withdrawals = dynamic(() => {
  if (rollupFeature.isEnabled && rollupFeature.type in rollupLoaders) {
    return rollupLoaders[rollupFeature.type as keyof typeof rollupLoaders]();
  }

  if (beaconChainFeature.isEnabled) {
    return import('src/features/chain-variants/beacon-chain/pages/withdrawals/BeaconChainWithdrawals');
  }

  throw new Error('Withdrawals feature is not enabled.');
}, { ssr: false });

const Page: NextPage = () => {
  return (
    <PageNextJs pathname="/withdrawals">
      <Withdrawals/>
    </PageNextJs>
  );
};

export default Page;

export { withdrawals as getServerSideProps } from 'src/server/getServerSideProps/main';
