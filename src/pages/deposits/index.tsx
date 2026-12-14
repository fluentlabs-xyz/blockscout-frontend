// SPDX-License-Identifier: LicenseRef-Blockscout

import type { NextPage } from 'next';
import dynamic from 'next/dynamic';
import React from 'react';

import PageNextJs from 'src/server/PageNextJs';

import config from 'src/config';

const rollupFeature = config.features.rollup;
const beaconChainFeature = config.features.beaconChain;

const rollupLoaders = {
  optimistic: () => import('src/features/rollup/optimism/pages/deposits/OptimisticL2Deposits'),
  arbitrum: () => import('src/features/rollup/arbitrum/pages/deposits/ArbitrumL2Deposits'),
  shibarium: () => import('src/features/rollup/shibarium/pages/deposits/ShibariumDeposits'),
  scroll: () => import('src/features/rollup/scroll/pages/deposits/ScrollL2Deposits'),
  fluent: () => import('src/features/rollup/fluent/pages/FluentL2Deposits'),
};

const Deposits = dynamic(() => {
  if (rollupFeature.isEnabled && rollupFeature.type in rollupLoaders) {
    return rollupLoaders[rollupFeature.type as keyof typeof rollupLoaders]();
  }

  if (beaconChainFeature.isEnabled && !beaconChainFeature.withdrawalsOnly) {
    return import('src/features/chain-variants/beacon-chain/pages/deposits/BeaconChainDeposits');
  }

  throw new Error('Deposits feature is not enabled.');
}, { ssr: false });

const Page: NextPage = () => {
  return (
    <PageNextJs pathname="/deposits">
      <Deposits/>
    </PageNextJs>
  );
};

export default Page;

export { deposits as getServerSideProps } from 'src/server/getServerSideProps/main';
