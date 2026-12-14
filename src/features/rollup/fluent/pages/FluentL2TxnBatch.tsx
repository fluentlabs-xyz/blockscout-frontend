// SPDX-License-Identifier: LicenseRef-Blockscout

import React from 'react';

import type { VerifierBatch } from 'src/features/rollup/fluent/types/verifier';

import useApiQuery from 'src/api/hooks/useApiQuery';

import PageTitle from 'src/shell/page/title/PageTitle';

import BlockEntity from 'src/slices/block/components/entity/BlockEntity';

import TextAd from 'src/features/ads/text/components/TextAd';
import BlockEntityL1 from 'src/features/rollup/common/components/BlockEntityL1';
import FluentVerifierBatchStatus from 'src/features/rollup/fluent/components/FluentVerifierBatchStatus';
import HashStringShortenDynamic from 'src/features/rollup/fluent/components/HashStringShorten';
import { VERIFIER_BATCH } from 'src/features/rollup/fluent/stubs/verifier';

import DataFetchAlert from 'src/shared/alerts/ApiFetchAlert';
import PrevNext from 'src/shared/buttons/PrevNext';
import * as DetailedInfo from 'src/shared/detailed-info/DetailedInfo';
import throwOnAbsentParamError from 'src/shared/errors/throw-on-absent-param-error';
import getQueryParamString from 'src/shared/router/get-query-param-string';
import { useRouter } from 'src/shared/router/useRouter';
import CopyToClipboard from 'src/shared/texts/CopyToClipboard';

import { Skeleton } from 'src/toolkit/chakra/skeleton';

const PAGE_LIMIT = 1;

const PLACEHOLDER_DATA = {
  items: [ VERIFIER_BATCH ],
  limit: PAGE_LIMIT,
  has_more: true,
  next_cursor: VERIFIER_BATCH.index,
  next_page_params: {
    cursor: VERIFIER_BATCH.index,
    limit: PAGE_LIMIT,
  },
};

interface HashValueProps {
  hash: string;
  isLoading?: boolean;
}

const HashValue = ({ hash, isLoading }: HashValueProps) => {
  return (
    <>
      <Skeleton loading={ isLoading } display="inline-block">
        <HashStringShortenDynamic hash={ hash }/>
      </Skeleton>
      <CopyToClipboard text={ hash } isLoading={ isLoading }/>
    </>
  );
};

const FluentL2TxnBatch = () => {
  const router = useRouter();
  const number = getQueryParamString(router.query.number);

  throwOnAbsentParamError(number);

  const batchNumber = Number(number);
  const isBatchNumberValid = Number.isInteger(batchNumber) && batchNumber >= 0;

  const batchQuery = useApiQuery<'verifier:batches', unknown, VerifierBatch | undefined>('verifier:batches', {
    queryParams: isBatchNumberValid ? {
      limit: PAGE_LIMIT,
      cursor: batchNumber + 1,
    } : undefined,
    queryOptions: {
      enabled: isBatchNumberValid,
      placeholderData: PLACEHOLDER_DATA,
      select: (response) => response.items[0],
    },
  });

  const batch = batchQuery.data;
  const isLoading = batchQuery.isPlaceholderData;
  const isNotFound = !isLoading && !batchQuery.isError && (!batch || batch.index !== batchNumber);

  const nextBatchQuery = useApiQuery<'verifier:batches', unknown, VerifierBatch | undefined>('verifier:batches', {
    queryParams: isBatchNumberValid ? {
      limit: PAGE_LIMIT,
      cursor: batchNumber + 2,
    } : undefined,
    queryOptions: {
      enabled: isBatchNumberValid && !isNotFound,
      select: (response) => response.items[0],
    },
  });

  const hasNextBatch = nextBatchQuery.data?.index === batchNumber + 1;

  const handlePrevNextClick = React.useCallback((direction: 'prev' | 'next') => {
    if (!isBatchNumberValid) {
      return;
    }

    if (direction === 'next' && !hasNextBatch) {
      return;
    }

    const increment = direction === 'next' ? +1 : -1;
    const nextNumber = batchNumber + increment;

    if (nextNumber < 0) {
      return;
    }
    router.push({ pathname: '/batches/[number]', query: { number: String(nextNumber) } }, undefined);
  }, [ batchNumber, hasNextBatch, isBatchNumberValid, router ]);

  return (
    <>
      <TextAd mb={ 6 }/>
      <PageTitle title={ `Txn batch #${ number }` }/>

      { !isBatchNumberValid || batchQuery.isError || isNotFound ? <DataFetchAlert/> : null }

      { batch ? (
        <DetailedInfo.Container>
          <DetailedInfo.ItemLabel>
            Txn batch number
          </DetailedInfo.ItemLabel>
          <DetailedInfo.ItemValue>
            <Skeleton loading={ isLoading } display="inline-block">{ batch.index.toLocaleString() }</Skeleton>
            <PrevNext
              ml={ 6 }
              onClick={ handlePrevNextClick }
              prevLabel="View previous txn batch"
              nextLabel="View next txn batch"
              isPrevDisabled={ batch.index === 0 }
              isNextDisabled={ !hasNextBatch }
              isLoading={ isLoading }
            />
          </DetailedInfo.ItemValue>

          <DetailedInfo.ItemLabel>
            Status
          </DetailedInfo.ItemLabel>
          <DetailedInfo.ItemValue>
            <FluentVerifierBatchStatus status={ batch.status } isLoading={ isLoading }/>
          </DetailedInfo.ItemValue>

          <DetailedInfo.ItemLabel>
            Batch root
          </DetailedInfo.ItemLabel>
          <DetailedInfo.ItemValue>
            <HashValue hash={ batch.batch_root } isLoading={ isLoading }/>
          </DetailedInfo.ItemValue>

          <DetailedInfo.ItemLabel>
            From block hash
          </DetailedInfo.ItemLabel>
          <DetailedInfo.ItemValue>
            <HashValue hash={ batch.from_block_hash } isLoading={ isLoading }/>
          </DetailedInfo.ItemValue>

          <DetailedInfo.ItemLabel>
            To block hash
          </DetailedInfo.ItemLabel>
          <DetailedInfo.ItemValue>
            <HashValue hash={ batch.to_block_hash } isLoading={ isLoading }/>
          </DetailedInfo.ItemValue>

          <DetailedInfo.ItemLabel>
            Start block
          </DetailedInfo.ItemLabel>
          <DetailedInfo.ItemValue>
            <BlockEntity number={ batch.start_block } isLoading={ isLoading } noIcon/>
          </DetailedInfo.ItemValue>

          <DetailedInfo.ItemLabel>
            End block
          </DetailedInfo.ItemLabel>
          <DetailedInfo.ItemValue>
            <BlockEntity number={ batch.end_block } isLoading={ isLoading } noIcon/>
          </DetailedInfo.ItemValue>

          <DetailedInfo.ItemLabel>
            Blocks
          </DetailedInfo.ItemLabel>
          <DetailedInfo.ItemValue>
            <Skeleton loading={ isLoading } display="inline-block">{ batch.block_count.toLocaleString() }</Skeleton>
          </DetailedInfo.ItemValue>

          <DetailedInfo.ItemLabel>
            L1 event block
          </DetailedInfo.ItemLabel>
          <DetailedInfo.ItemValue>
            <BlockEntityL1 number={ batch.l1_event_block } isLoading={ isLoading } noIcon/>
          </DetailedInfo.ItemValue>

          <DetailedInfo.ItemLabel>
            Resolved
          </DetailedInfo.ItemLabel>
          <DetailedInfo.ItemValue>
            <Skeleton loading={ isLoading } display="inline-block">{ batch.interval_resolved ? 'Yes' : 'No' }</Skeleton>
          </DetailedInfo.ItemValue>
        </DetailedInfo.Container>
      ) : null }
    </>
  );
};

export default FluentL2TxnBatch;
