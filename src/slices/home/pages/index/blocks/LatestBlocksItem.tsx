// SPDX-License-Identifier: LicenseRef-Blockscout

import { Box, Flex } from '@chakra-ui/react';
import React from 'react';

import type { schemas } from '@blockscout/api-types';

import AddressEntity from 'src/slices/address/components/entity/AddressEntity';
import BlockEntity from 'src/slices/block/components/entity/BlockEntity';
import getBlockTotalReward from 'src/slices/block/utils/get-block-total-reward';
import { currencyUnits } from 'src/slices/chain/units';
import getNetworkValidatorTitle from 'src/slices/chain/verification-type/utils/get-chain-validator-title';

import config from 'src/config';
import { getFeaturePayload } from 'src/config/utils/features';
import TimeWithTooltip from 'src/shared/date-and-time/TimeWithTooltip';
import IconSvg from 'src/sprite/SpriteIcon';

import { Skeleton } from 'src/toolkit/chakra/skeleton';
import { Tooltip } from 'src/toolkit/chakra/tooltip';

type Block = schemas['Block'];
type Props = {

  block: Block;
  isLoading?: boolean;
  animation?: string;
};

const LatestBlocksItem = ({ block, isLoading, animation }: Props) => {
  const totalReward = getBlockTotalReward(block);
  const rollupFeature = getFeaturePayload(config.features.rollup);
  const hideRollupRewardAndMiner = Boolean(rollupFeature && rollupFeature.type !== 'fluent');

  return (
    <Box
      animation={ animation }
      borderRadius="md"
      border="1px solid"
      borderColor="border.divider"
      p={ 3 }
    >
      <Flex alignItems="center" overflow="hidden" w="100%" mb={ 3 }>
        <BlockEntity
          isLoading={ isLoading }
          number={ block.height }
          tailLength={ 2 }
          textStyle="xl"
          fontWeight={ 500 }
          mr="auto"
        />
        { Boolean(block.celo?.l1_era_finalized_epoch_number) && (
          <Tooltip content={ `Finalized epoch #${ block.celo?.l1_era_finalized_epoch_number }` }>
            <IconSvg name="checkered_flag" boxSize={ 5 } p="1px" ml={ 2 } isLoading={ isLoading } flexShrink={ 0 }/>
          </Tooltip>
        ) }
        <TimeWithTooltip
          timestamp={ block.timestamp }
          enableIncrement={ !isLoading }
          timeFormat="relative"
          isLoading={ isLoading }
          color="text.secondary"
          display="inline-block"
          textStyle="sm"
          flexShrink={ 0 }
          ml={ 2 }
        />
      </Flex>
      <Flex gap={ 2 } direction="column" fontSize="sm">
        <Flex justify="space-between">
          <Skeleton loading={ isLoading } color="grey.50">Txn</Skeleton>
          <Skeleton loading={ isLoading } color="white"><span>{ block.transactions_count }</span></Skeleton>
        </Flex>

        { !hideRollupRewardAndMiner && !config.slices.block.hiddenFields?.total_reward && (
          <Flex justify="space-between">
            <Skeleton loading={ isLoading } color="grey.50">Reward</Skeleton>
            <Skeleton loading={ isLoading } color="white">
              <span>
                { totalReward.dp(10).toFixed() } { currencyUnits.ether }
              </span>
            </Skeleton>
          </Flex>
        ) }

        { !hideRollupRewardAndMiner && !config.slices.block.hiddenFields?.miner && (
          <Flex justify="space-between" w="100%">
            <Skeleton loading={ isLoading } color="grey.50" textTransform="capitalize">{ getNetworkValidatorTitle() }</Skeleton>
            <AddressEntity
              address={ block.miner }
              isLoading={ isLoading }
              color="white"
              noIcon
              truncation="constant"
            />
          </Flex>
        ) }
      </Flex>
    </Box>
  );
};

export default LatestBlocksItem;
