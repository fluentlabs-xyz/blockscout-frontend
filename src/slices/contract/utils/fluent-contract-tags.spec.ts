// SPDX-License-Identifier: LicenseRef-Blockscout

import { describe, expect, it } from 'vitest';

import { getFluentContractTags } from './fluent-contract-tags';

describe('Fluent contract tags', () => {
  it('recognizes the shared token runtime without treating other runtime-owned accounts as tokens', () => {
    const [ tag ] = getFluentContractTags('0xef440000000000000000000000000000000000005200080001');

    expect(tag.name).toBe('UST-20');
    expect(tag.meta?.tooltipUrl).toContain('08-universal-token.md');
    expect(getFluentContractTags('0xef4400111111111111111111111111111111111111111100')).toEqual([]);
  });

  it('labels WebAssembly contracts and keeps EVM or unavailable bytecode untagged', () => {
    expect(getFluentContractTags('0xef520061736d01000000')[0]?.name).toBe('WASM');
    expect(getFluentContractTags('0x6080604052')).toEqual([]);
    expect(getFluentContractTags(undefined)).toEqual([]);
  });
});
