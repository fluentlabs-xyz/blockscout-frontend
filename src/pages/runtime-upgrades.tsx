// SPDX-License-Identifier: LicenseRef-Blockscout

import type { NextPage } from 'next';
import dynamic from 'next/dynamic';
import React from 'react';

import PageNextJs from 'src/server/PageNextJs';

const RuntimeUpgrades = dynamic(() => import('src/features/runtime-upgrades/pages/RuntimeUpgrades'), { ssr: false });

const Page: NextPage = () => {
  return (
    <PageNextJs pathname="/runtime-upgrades">
      <RuntimeUpgrades/>
    </PageNextJs>
  );
};

export default Page;

export { base as getServerSideProps } from 'src/server/getServerSideProps/main';
