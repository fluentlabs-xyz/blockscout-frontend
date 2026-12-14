// SPDX-License-Identifier: LicenseRef-Blockscout

import { Box, Flex, Text } from '@chakra-ui/react';
import React from 'react';

import type {
  FluentBridgeTransactionItem,
  FluentBridgeTransferType,
} from 'src/features/rollup/fluent/types/fluentBridge';
import type { VerifierBatchStatus } from 'src/features/rollup/fluent/types/verifier';
import type { PaginationParams } from 'src/shared/pagination/types';

import useApiQuery from 'src/api/hooks/useApiQuery';

import PageTitle from 'src/shell/page/title/PageTitle';

import TxEntity from 'src/slices/tx/components/entity/TxEntity';

import BatchEntityL2 from 'src/features/rollup/common/components/BatchEntityL2';
import TxEntityL1 from 'src/features/rollup/common/components/TxEntityL1';
import { layerLabels } from 'src/features/rollup/common/utils/layer';
import FluentHashValue from 'src/features/rollup/fluent/components/FluentHashValue';
import FluentVerifierBatchStatus from 'src/features/rollup/fluent/components/FluentVerifierBatchStatus';
import HashStringShorten from 'src/features/rollup/fluent/components/HashStringShorten';

import config from 'src/config';
import TimeFormatToggle from 'src/shared/date-and-time/TimeFormatToggle';
import TimeWithTooltip from 'src/shared/date-and-time/TimeWithTooltip';
import DataListDisplay from 'src/shared/lists/DataList';
import StickyPaginationWithText from 'src/shared/pagination/StickyPaginationWithText';
import { route } from 'src/shared/router/routes';
import AssetValue from 'src/shared/values/entity/AssetValue';
import NativeCoinValue from 'src/shared/values/entity/NativeCoinValue';

import { Badge } from 'src/toolkit/chakra/badge';
import { Link } from 'src/toolkit/chakra/link';
import { Skeleton } from 'src/toolkit/chakra/skeleton';
import { TableBody, TableCell, TableColumnHeader, TableHeader, TableRoot, TableRow } from 'src/toolkit/chakra/table';
import { nbsp, rightLineArrow } from 'src/toolkit/utils/htmlEntities';

const PAGE_LIMIT = 50;
const SKELETON_ROWS_COUNT = 10;

const rollupFeature = config.features.rollup;

function getNftTypeLabel(assetType: string): string | null {
  switch (assetType) {
    case 'erc721':
      return 'ERC-721';
    case 'erc1155':
      return 'ERC-1155';
    default:
      return null;
  }
}

interface Props {
  transferType: FluentBridgeTransferType;
}

function makeSkeletonItem(transferType: FluentBridgeTransferType): FluentBridgeTransactionItem {
  return {
    transfer_type: transferType,
    direction: transferType === 'deposit' ? 'l1_to_l2' : 'l2_to_l1',
    status: '',
    message_hash: '',
    sender: '',
    recipient: '',
    sender_gateway: '',
    receiver_gateway: '',
    asset_type: '',
    amount: '0',
    token_name: null,
    token_symbol: null,
    token_decimals: null,
    l1_tx_hash: null,
    l2_tx_hash: null,
    sent_tx_hash: null,
    received_tx_hash: null,
    source_stream: '',
    target_stream: '',
    sent_block_number: null,
    received_block_number: null,
    l1_block_number: null,
    l2_block_number: null,
    batch_index: null,
    batch_status_code: null,
    batch_status_name: null,
    sent_at: null,
    received_at: null,
    successful_call: null,
    value: null,
    fee: null,
    chain_id: null,
    valid_until_block_number: null,
    nonce: null,
    data: null,
  };
}

const FluentBridgeTransactionsTableRow = ({ item, isLoading }: { item: FluentBridgeTransactionItem; isLoading?: boolean }) => {
  if (isLoading) {
    return (
      <TableRow>
        <TableCell><Skeleton loading display="inline-block" minW="120px">0x0</Skeleton></TableCell>
        <TableCell><Skeleton loading display="inline-block" minW="150px">0x0</Skeleton></TableCell>
        <TableCell><Skeleton loading display="inline-block" minW="150px">0x0</Skeleton></TableCell>
        <TableCell isNumeric><Skeleton loading display="inline-block" minW="90px">0</Skeleton></TableCell>
        <TableCell><Skeleton loading display="inline-block" minW="70px">#0</Skeleton></TableCell>
        <TableCell><Skeleton loading display="inline-block" minW="110px">status</Skeleton></TableCell>
        <TableCell><Skeleton loading display="inline-block" minW="120px">time</Skeleton></TableCell>
      </TableRow>
    );
  }

  const batchStatus: VerifierBatchStatus | null = item.batch_status_name ? {
    code: item.batch_status_code ?? -1,
    name: item.batch_status_name,
  } : null;

  const amountContent = (() => {
    const nftLabel = getNftTypeLabel(item.asset_type);

    if (nftLabel) {
      const collectionLink = (() => {
        if (item.token_l2_address) {
          return (
            <Link href={ route({ pathname: '/token/[hash]', query: { hash: item.token_l2_address } }) }>
              <HashStringShorten hash={ item.token_l2_address }/>
            </Link>
          );
        }

        if (item.token_l1_address && rollupFeature.isEnabled) {
          const href = rollupFeature.parentChain.baseUrl +
            route({ pathname: '/token/[hash]', query: { hash: item.token_l1_address } });

          return (
            <Link href={ href } external>
              <HashStringShorten hash={ item.token_l1_address }/>
            </Link>
          );
        }

        return null;
      })();

      return (
        <Flex alignItems="center" justifyContent="flex-end" columnGap={ 2 }>
          <Badge colorPalette="gray">{ nftLabel }</Badge>
          { collectionLink }
        </Flex>
      );
    }

    if (item.asset_type === 'token' || item.token_symbol || item.token_name || typeof item.token_decimals === 'number') {
      return (
        <AssetValue
          amount={ item.amount }
          decimals={ typeof item.token_decimals === 'number' ? item.token_decimals : 18 }
          asset={ item.token_symbol || item.token_name || undefined }
          noTooltip
        />
      );
    }

    return <NativeCoinValue amount={ item.amount }/>;
  })();

  return (
    <TableRow>
      <TableCell verticalAlign="middle" minW="220px">
        { item.message_hash ? (
          <FluentHashValue hash={ item.message_hash }/>
        ) : <Text color="text.secondary">-</Text> }
      </TableCell>
      <TableCell verticalAlign="middle">
        { item.l1_tx_hash ? (
          <TxEntityL1 hash={ item.l1_tx_hash } truncation="constant_long" noIcon noCopy/>
        ) : (
          <Text color="text.secondary">-</Text>
        ) }
      </TableCell>
      <TableCell verticalAlign="middle">
        { item.l2_tx_hash ? (
          <TxEntity hash={ item.l2_tx_hash } truncation="constant_long" noIcon/>
        ) : (
          <Text color="text.secondary">-</Text>
        ) }
      </TableCell>
      <TableCell verticalAlign="middle" isNumeric>
        { amountContent }
      </TableCell>
      <TableCell verticalAlign="middle">
        { typeof item.batch_index === 'number' ? (
          <BatchEntityL2 number={ item.batch_index } noIcon/>
        ) : (
          <Text color="text.secondary">Not included</Text>
        ) }
      </TableCell>
      <TableCell verticalAlign="middle">
        { batchStatus ? <FluentVerifierBatchStatus status={ batchStatus }/> : <Text color="text.secondary">-</Text> }
      </TableCell>
      <TableCell verticalAlign="middle">
        { item.sent_at ? <TimeWithTooltip timestamp={ item.sent_at } color="text.secondary"/> : <Text color="text.secondary">-</Text> }
      </TableCell>
    </TableRow>
  );
};

const FluentBridgeTransactionsPage = ({ transferType }: Props) => {
  const [ page, setPage ] = React.useState(1);
  const offset = (page - 1) * PAGE_LIMIT;

  const { data, isError, isPlaceholderData } = useApiQuery('verifier:bridge_transactions', {
    queryParams: {
      transfer_type: transferType,
      limit: PAGE_LIMIT,
      offset,
    },
    queryOptions: {
      placeholderData: {
        items: Array.from({ length: SKELETON_ROWS_COUNT }, () => makeSkeletonItem(transferType)),
        limit: PAGE_LIMIT,
        offset,
        has_more: true,
        next_offset: offset + PAGE_LIMIT,
      },
    },
  });

  const pagination: PaginationParams = React.useMemo(() => ({
    page,
    onNextPageClick: () => setPage((prev) => prev + 1),
    onPrevPageClick: () => setPage((prev) => Math.max(1, prev - 1)),
    resetPage: () => setPage(1),
    hasPages: page > 1,
    hasNextPage: Boolean(data?.has_more),
    canGoBackwards: page > 1,
    isLoading: isPlaceholderData,
    isVisible: page > 1 || Boolean(data?.has_more),
  }), [ data?.has_more, isPlaceholderData, page ]);

  const title = transferType === 'deposit' ?
    `Deposits (${ layerLabels.parent }${ nbsp }${ rightLineArrow }${ nbsp }${ layerLabels.current })` :
    `Withdrawals (${ layerLabels.current }${ nbsp }${ rightLineArrow }${ nbsp }${ layerLabels.parent })`;

  const emptyText = transferType === 'deposit' ? 'There are no deposits.' : 'There are no withdrawals.';

  const listLabel = transferType === 'deposit' ? 'deposits' : 'withdrawals';
  const currentOffset = data?.offset ?? offset;
  const currentItemsCount = data?.items?.length ?? 0;
  const fromItem = currentItemsCount > 0 ? currentOffset + 1 : 0;
  const toItem = currentOffset + currentItemsCount;

  const text = isError ? null : (
    <Skeleton loading={ isPlaceholderData } display="inline-block">
      Showing { fromItem.toLocaleString() }-{ toItem.toLocaleString() } { listLabel }
    </Skeleton>
  );

  const actionBar = <StickyPaginationWithText text={ text } pagination={ pagination }/>;

  const content = data?.items ? (
    <Box overflowX="auto">
      <TableRoot tableLayout="auto" minW="1320px">
        <TableHeader>
          <TableRow>
            <TableColumnHeader>Message hash</TableColumnHeader>
            <TableColumnHeader>{ layerLabels.parent } txn hash</TableColumnHeader>
            <TableColumnHeader>{ layerLabels.current } txn hash</TableColumnHeader>
            <TableColumnHeader isNumeric>Amount</TableColumnHeader>
            <TableColumnHeader>Batch inclusion</TableColumnHeader>
            <TableColumnHeader>Batch status</TableColumnHeader>
            <TableColumnHeader>
              Sent at
              <TimeFormatToggle/>
            </TableColumnHeader>
          </TableRow>
        </TableHeader>
        <TableBody>
          { data.items.map((item, index) => (
            <FluentBridgeTransactionsTableRow
              key={ `${ item.message_hash || 'tx' }-${ item.batch_index ?? 'none' }-${ index }` }
              item={ item }
              isLoading={ isPlaceholderData }
            />
          )) }
        </TableBody>
      </TableRoot>
    </Box>
  ) : null;

  return (
    <>
      <PageTitle title={ title } withTextAd/>
      <DataListDisplay
        isError={ isError }
        itemsNum={ data?.items?.length }
        emptyText={ emptyText }
        actionBar={ actionBar }
      >
        { content }
      </DataListDisplay>
    </>
  );
};

export default React.memo(FluentBridgeTransactionsPage);
