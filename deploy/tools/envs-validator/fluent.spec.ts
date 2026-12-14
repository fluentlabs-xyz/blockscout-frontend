// SPDX-License-Identifier: LicenseRef-Blockscout

import { describe, expect, it } from 'vitest';

import { multichainConfig, singleChainConfig } from './mocks/instance';
import schema from './schema';
import multichainSchema from './schema_multichain';
import { getValidationErrors } from './utils';

describe.each([
  { mode: 'single-chain', schema, config: singleChainConfig },
  { mode: 'multichain', schema: multichainSchema, config: multichainConfig },
])('Fluent $mode environment', ({ schema, config }) => {
  it.each([ 'mainnet', 'testnet', 'devnet' ])('accepts the %s preset', (network) => {
    expect(getValidationErrors(schema, { ...config, NEXT_PUBLIC_CHAIN: network })).toEqual([]);
  });

  it('rejects an unsupported preset', () => {
    expect(getValidationErrors(schema, { ...config, NEXT_PUBLIC_CHAIN: 'invalid' })).toEqual([
      'NEXT_PUBLIC_CHAIN: Invalid type: Expected ("mainnet" | "testnet" | "devnet") but received "invalid"',
    ]);
  });

  it('accepts the legacy API specification setting', () => {
    expect(getValidationErrors(schema, { ...config, NEXT_PUBLIC_API_SPEC_URL: 'https://example.com/api.json' })).toEqual([]);
  });
});

describe('Fluent service configuration', () => {
  it('accepts separate explorer and rollup verifier endpoints', () => {
    expect(getValidationErrors(schema, {
      ...singleChainConfig,
      NEXT_PUBLIC_CHAIN: 'testnet',
      NEXT_PUBLIC_EXPLORER_API_HOST: 'testnet.fluentscan.xyz',
      NEXT_PUBLIC_EXPLORER_API_URL: 'https://testnet.fluentscan.xyz',
      NEXT_PUBLIC_VERIFIER_API_HOST: 'https://api.gblend.xyz',
    })).toEqual([]);
  });

  it.each([ 'NEXT_PUBLIC_EXPLORER_API_URL', 'NEXT_PUBLIC_VERIFIER_API_HOST' ])('rejects a malformed %s', (name) => {
    expect(getValidationErrors(schema, { ...singleChainConfig, [name]: 'not a url' })).toEqual([
      `${ name }: Invalid URL: Received "not a url"`,
    ]);
  });
});
