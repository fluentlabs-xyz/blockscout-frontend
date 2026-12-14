// SPDX-License-Identifier: LicenseRef-Blockscout
// @vitest-environment jsdom

import { renderHook } from '@testing-library/react';

import { describe, expect, it, vi } from 'vitest';
import withEnvs from 'vitest/utils/mockEnvs';

const router = vi.hoisted(() => ({ pathname: '/batches', query: {} }));
vi.mock('src/shared/router/useRouter', () => ({ useRouter: () => router }));

async function getBlockchainLinks(type: string, extras: Array<[ string, string ]> = []) {
  return withEnvs([
    [ 'NEXT_PUBLIC_ROLLUP_TYPE', type ],
    [ 'NEXT_PUBLIC_ROLLUP_PARENT_CHAIN', '{"baseUrl":"https://eth-sepolia.blockscout.com"}' ],
    ...extras,
  ], async() => {
    const { 'default': useNavItems, isGroupItem } = await import('./useNavItems');
    const { result, unmount } = renderHook(useNavItems);
    const blockchain = result.current.mainNavItems.find((item) => item.text === 'Blockchain');
    const links = blockchain && isGroupItem(blockchain) ? blockchain.subItems.flat() : [];
    unmount();
    return links;
  });
}

describe('blockchain navigation', () => {
  it.each([ 'fluent', 'optimistic', 'arbitrum', 'scroll' ])('shows bridge and batch routes for %s', async(type) => {
    const links = await getBlockchainLinks(type);
    const paths = links.flatMap((item) => 'nextRoute' in item ? [ item.nextRoute.pathname ] : []);

    expect(paths).toContain('/deposits');
    expect(paths).toContain('/withdrawals');
    expect(paths).toContain('/batches');
    expect(paths).toContain('/runtime-upgrades');
    expect(links.find((item) => item.text === 'Txn batches')).toMatchObject({ isActive: true });
  });

  it('keeps Shibarium bridge routes and zkSync batches available', async() => {
    const shibarium = await getBlockchainLinks('shibarium');
    const zkSync = await getBlockchainLinks('zkSync');

    expect(shibarium.some((item) => item.text.startsWith('Deposits'))).toBe(true);
    expect(zkSync.some((item) => item.text === 'Txn batches')).toBe(true);
  });

  it('keeps runtime upgrades accessible without a rollup preset', async() => {
    const links = await getBlockchainLinks('');

    expect(links.some((item) => item.text === 'Runtime upgrades')).toBe(true);
    expect(links.some((item) => item.text === 'Txn batches')).toBe(false);
  });
});
