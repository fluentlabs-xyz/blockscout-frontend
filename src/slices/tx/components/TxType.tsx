// SPDX-License-Identifier: LicenseRef-Blockscout

import React from 'react';

import type { schemas } from '@blockscout/api-types';

import type { BadgeProps } from 'src/toolkit/chakra/badge';
import { Tag } from 'src/toolkit/chakra/tag';

export interface Props extends BadgeProps {
  types: schemas['Transaction']['transaction_types'];
  isLoading?: boolean;
}

const TYPES_ORDER: schemas['Transaction']['transaction_types'] = [
  'op_stack_l1_attributes_transaction',
  'op_stack_post_exec_transaction',
  'blob_transaction',
  'rootstock_remasc',
  'rootstock_bridge',
  'token_creation',
  'contract_creation',
  'token_transfer',
  'contract_call',
  'coin_transfer',
  // Listed last and deliberately given no label of its own — the details page header carries the
  // "Sponsored" tag instead, and lists have no room for it. An unlisted type would score -1 here and sort
  // ahead of every real one, masking labels like "Contract call".
  'sponsored_transaction',
];

const TxType = ({ types, isLoading }: Props) => {
  const typeToShow = types.slice().sort((t1, t2) => TYPES_ORDER.indexOf(t1) - TYPES_ORDER.indexOf(t2))[0];

  let label;

  switch (typeToShow) {
    case 'contract_call':
      label = 'Contract call';
      break;
    case 'blob_transaction':
      label = 'Blob txn';
      break;
    case 'contract_creation':
      label = 'Contract creation';
      break;
    case 'token_transfer':
      label = 'Token transfer';
      break;
    case 'token_creation':
      label = 'Token creation';
      break;
    case 'coin_transfer':
      label = 'Coin transfer';
      break;
    case 'op_stack_l1_attributes_transaction':
      label = 'L1 attr tx';
      break;
    case 'op_stack_post_exec_transaction':
      label = 'Post exec tx';
      break;
    case 'rootstock_remasc':
      label = 'REMASC';
      break;
    case 'rootstock_bridge':
      label = 'Bridge';
      break;
    default:
      label = 'Transaction';
  }

  if (!label) {
    return null;
  }

  return (
    <Tag variant="surface" fontSize="16px" borderColor="transparent" boxShadow="none" background="transparent" p={ 0 } >
      { !isLoading ? label : '' }
    </Tag>
  );
};

export default TxType;
