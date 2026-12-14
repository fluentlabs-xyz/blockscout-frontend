// SPDX-License-Identifier: LicenseRef-Blockscout

import React from 'react';

import type { FluentBridgeTransactionItem, FluentBridgeTransactionsResponse } from '../types/fluentBridge';

import { ENVS_MAP } from 'playwright/fixtures/mockEnvs';
import { test, expect } from 'playwright/lib';

import FluentBridgeTransactionsPage from './FluentBridgeTransactionsPage';

const collection = '0x1111111111111111111111111111111111111111';
const baseItem: FluentBridgeTransactionItem = {
  transfer_type: 'deposit',
  direction: 'l1_to_l2',
  status: 'completed',
  message_hash: `0x${ '11'.repeat(32) }`,
  sender: collection,
  recipient: collection,
  sender_gateway: collection,
  receiver_gateway: collection,
  asset_type: 'token',
  amount: '1250000',
  token_name: 'USD Coin',
  token_symbol: 'USDC',
  token_decimals: 6,
  l1_tx_hash: null,
  l2_tx_hash: null,
  sent_tx_hash: null,
  received_tx_hash: null,
  source_stream: 'ethereum',
  target_stream: 'fluent',
  sent_block_number: null,
  received_block_number: null,
  l1_block_number: null,
  l2_block_number: null,
  batch_index: null,
  batch_status_code: null,
  batch_status_name: null,
  sent_at: null,
  received_at: null,
  successful_call: true,
  value: null,
  fee: null,
  chain_id: '20994',
  valid_until_block_number: null,
  nonce: null,
  data: null,
};

const firstPage: FluentBridgeTransactionsResponse = {
  items: [
    baseItem,
    {
      ...baseItem,
      message_hash: `0x${ '22'.repeat(32) }`,
      asset_type: 'erc721',
      amount: '1',
      token_name: 'Fluent Collection',
      token_symbol: 'NFT',
      token_decimals: null,
      token_l2_address: collection,
    },
  ],
  limit: 50,
  offset: 0,
  has_more: true,
  next_offset: 50,
};

test('token amounts, NFT collections and offset pagination', async({ render, page, mockApiResponse, mockEnvs }) => {
  await mockEnvs([
    ...ENVS_MAP.scrollRollup,
    [ 'NEXT_PUBLIC_ROLLUP_TYPE', 'fluent' ],
    [ 'NEXT_PUBLIC_APP_ENV', 'testing' ],
    [ 'NEXT_PUBLIC_USE_NEXT_JS_PROXY', 'false' ],
    [ 'NEXT_PUBLIC_VERIFIER_API_HOST', 'http://localhost:3003' ],
  ]);
  await mockApiResponse('verifier:bridge_transactions', firstPage, {
    queryParams: { transfer_type: 'deposit', limit: 50, offset: 0 },
  });
  const nextPageUrl = await mockApiResponse('verifier:bridge_transactions', {
    items: [ { ...baseItem, amount: '2500000' } ],
    limit: 50,
    offset: 50,
    has_more: false,
    next_offset: null,
  }, {
    queryParams: { transfer_type: 'deposit', limit: 50, offset: 50 },
  });

  const component = await render(<FluentBridgeTransactionsPage transferType="deposit"/>);

  await expect(component.getByRole('row').filter({ hasText: 'USDC' })).toContainText(/1\.25\s*USDC/);
  const nftRow = component.getByRole('row').filter({ hasText: 'ERC-721' });
  await expect(nftRow).toBeVisible();
  await expect(nftRow.locator(`a[href="/token/${ collection }"]`)).toBeVisible();

  const nextRequest = page.waitForRequest(nextPageUrl);
  await component.getByRole('button', { name: 'Next page' }).click();
  await nextRequest;
  await expect(component.getByRole('row').filter({ hasText: 'USDC' })).toContainText(/2\.5\s*USDC/);
  await expect(component.getByText('Showing 51-51 deposits', { exact: true }).last()).toBeVisible();
  await expect(component.getByRole('button', { name: 'Next page' })).toBeDisabled();
});
