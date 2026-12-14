// SPDX-License-Identifier: LicenseRef-Blockscout

import React from 'react';

import { TruncateMiddleStatic } from 'src/toolkit/components/truncation/TruncateMiddleStatic';

interface Props {
  hash: string;
  type?: 'long' | 'short';
  noTooltip?: boolean;
}

const HashStringShorten = ({ hash, type, noTooltip }: Props) => (
  <TruncateMiddleStatic value={ hash } maxSymbols={ type === 'long' ? 20 : 12 } tooltip={ noTooltip ? false : undefined }/>
);

export default React.memo(HashStringShorten);
