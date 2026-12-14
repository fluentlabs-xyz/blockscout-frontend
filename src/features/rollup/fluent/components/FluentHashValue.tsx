// SPDX-License-Identifier: LicenseRef-Blockscout

import { Flex } from '@chakra-ui/react';
import React from 'react';

import HashStringShorten from 'src/features/rollup/fluent/components/HashStringShorten';

import CopyToClipboard from 'src/shared/texts/CopyToClipboard';

import { Link } from 'src/toolkit/chakra/link';

type Props = {
  hash: string;
  href?: string;
};

const FluentHashValue = ({ hash, href }: Props) => {
  const value = (
    <HashStringShorten
      hash={ hash }
      type="long"
      noTooltip
    />
  );

  return (
    <Flex alignItems="center" minW={ 0 }>
      { href ? (
        <Link href={ href } minW={ 0 }>
          { value }
        </Link>
      ) : value }
      <CopyToClipboard text={ hash } noTooltip/>
    </Flex>
  );
};

export default React.memo(FluentHashValue);
