// SPDX-License-Identifier: LicenseRef-Blockscout

import type { MetadataTag } from 'src/features/address-metadata/components/tag/types';

const TAG_META = {
  bgColor: 'linear-gradient(90deg, #FE6901 -7.32%, #FF7FFE 81.62%)',
  textColor: 'black',
};

export function getFluentContractTags(bytecode: string | null | undefined): Array<MetadataTag> {
  if (bytecode?.startsWith('0xef44000000000000000000000000000000000000520008')) {
    return [ {
      slug: 'UST-20', name: 'UST-20', tagType: 'custom', ordinal: 100,
      meta: {
        ...TAG_META,
        tooltipDescription: 'UST20 is Fluentbase’s shared token runtime',
        tooltipUrl: 'https://github.com/fluentlabs-xyz/fluentbase/blob/devel/docs/08-universal-token.md',
      },
    } ];
  }

  if (bytecode?.startsWith('0xef52')) {
    return [ {
      slug: 'wasm', name: 'WASM', tagType: 'custom', ordinal: 100,
      meta: { ...TAG_META, tooltipDescription: 'WASM is WebAssembly' },
    } ];
  }

  return [];
}
