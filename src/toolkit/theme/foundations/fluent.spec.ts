// SPDX-License-Identifier: LicenseRef-Blockscout

import { describe, expect, it } from 'vitest';
import withEnvs from 'vitest/utils/mockEnvs';

describe('Fluent theme', () => {
  it('keeps Fluent colors on a configured Fluent network', async() => {
    await withEnvs([ [ 'NEXT_PUBLIC_CHAIN', 'testnet' ], [ 'NEXT_PUBLIC_NETWORK_ID', '20994' ] ], async() => {
      const { 'default': colors } = await import('./colors');
      const { 'default': tokens } = await import('./semanticTokens');

      expect(colors.black.value).toBe('#000000');
      expect(colors.theme.bg.primary._dark.value).toBe('#000000');
      expect(colors.gray['500'].value).toBe('rgba(255, 255, 255, 0.50)');
      expect(tokens).toMatchObject({
        colors: { border: { divider: { value: { _light: '{colors.blackAlpha.100}', _dark: '{colors.grey.30}' } } } },
      });
    });
  });

  it('recognizes a Fluent network by chain id without a preset', async() => {
    await withEnvs([ [ 'NEXT_PUBLIC_CHAIN', '' ], [ 'NEXT_PUBLIC_NETWORK_ID', '25363' ] ], async() => {
      const { 'default': colors } = await import('./colors');

      expect(colors.theme.bg.primary._dark.value).toBe('#000000');
    });
  });

  it('keeps the upstream defaults on other networks', async() => {
    await withEnvs([ [ 'NEXT_PUBLIC_CHAIN', '' ], [ 'NEXT_PUBLIC_NETWORK_ID', '1' ], [ 'NEXT_PUBLIC_ROLLUP_TYPE', '' ] ], async() => {
      const { 'default': colors } = await import('./colors');

      expect(colors.black.value).toBe('#101112');
      expect(colors.theme.bg.primary._dark.value).toBe('#101112');
    });
  });
});
