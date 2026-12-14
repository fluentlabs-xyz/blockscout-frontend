// SPDX-License-Identifier: LicenseRef-Blockscout

import { VStack, Flex, Box } from '@chakra-ui/react';
import React from 'react';

import type { FeaturedNetwork, NetworkGroup } from './types';

import NetworkMenuLink from 'src/shell/top-bar/chain-menu/ChainMenuLink';

import config from 'src/config';

import { Link } from 'src/toolkit/chakra/link';
import { PopoverBody, PopoverContent } from 'src/toolkit/chakra/popover';
import { Skeleton } from 'src/toolkit/chakra/skeleton';
import { TabsContent, TabsList, TabsRoot, TabsTrigger } from 'src/toolkit/chakra/tabs';

interface Props {
  tabs: Array<NetworkGroup>;
  items?: Array<FeaturedNetwork>;
}

const NetworkMenuContent = ({ items, tabs }: Props) => {
  const selectedNetwork = items?.find(({ isActive }) => isActive);
  const defaultTab = tabs.find((tab) => selectedNetwork?.group === tab);

  const [ value, setValue ] = React.useState<NetworkGroup>(defaultTab ?? 'Mainnets');

  const handleTabChange = React.useCallback(({ value }: { value: string }) => {
    setValue(value as NetworkGroup);
  }, []);

  const content = (() => {
    if (!items || items.length === 0) {
      return (
        <Flex flexDir="column" rowGap={ 2 }>
          <Flex my={ 2 } alignItems="center">
            <Skeleton loading h="16px" w="100px"/>
          </Flex>
          <Flex my={ 2 } alignItems="center">
            <Skeleton loading h="16px" w="100px"/>
          </Flex>
          <Flex my={ 2 } alignItems="center">
            <Skeleton loading h="16px" w="100px"/>
          </Flex>
        </Flex>
      );
    }

    const viewAllLink = config.shell.topBar.chainMenu.allLink && (
      <Link
        href={ config.shell.topBar.chainMenu.allLink }
        external
        noIcon
        variant="secondary"
        my={ 2 }
        px={ 2 }
        fontSize="xs"
      >
        View all chains
      </Link>
    );

    if (tabs.length === 1) {
      return (
        <VStack as="ul" gap={ 1 } alignItems="stretch" overflowY="scroll" maxH="516px">
          { items
            .filter((network) => network.group === tabs[0])
            .map((network) => (
              <NetworkMenuLink
                key={ network.title }
                { ...network }
              />
            )) }
          { viewAllLink }
        </VStack>
      );
    }

    if (config.shell.topBar.chainMenu.mode === 'list') {
      return (
        <VStack overflowY="scroll" maxH="516px" alignItems="stretch">
          { tabs.map((tab, index) => {
            return (
              <Box key={ tab }>
                <VStack key={ tab } as="ul" alignItems="stretch">
                  { items
                    .filter((network) => network.group === tab)
                    .map((network) => (
                      <NetworkMenuLink
                        key={ network.title }
                        { ...network }
                      />
                    )) }
                  { index === tabs.length - 1 && viewAllLink }
                </VStack>
              </Box>
            );
          }) }
        </VStack>
      );
    }

    return (
      <TabsRoot
        variant="segmented"
        width="full"
        fitted
        size="sm"
        lazyMount
        value={ value }
        onValueChange={ handleTabChange }
      >
        { tabs.length > 1 && (
          <TabsList mb={ 2 } width="full">
            { tabs.map((tab) => (
              <TabsTrigger
                key={ tab }
                textTransform="capitalize"
                value={ tab }
              >
                { tab }
              </TabsTrigger>
            )) }
          </TabsList>
        ) }
        <Box>
          { tabs.map((tab) => (
            <TabsContent key={ tab } value={ tab } p={ 0 }>
              <VStack as="ul" gap={ 1 } alignItems="stretch" overflowY="scroll" maxH="516px">
                { items
                  .filter((network) => network.group === tab)
                  .map((network) => (
                    <NetworkMenuLink
                      key={ network.title }
                      { ...network }
                    />
                  )) }
                { viewAllLink }
              </VStack>
            </TabsContent>
          )) }
        </Box>
      </TabsRoot>
    );
  })();

  return (
    <PopoverContent w="150px" maxH="unset">
      <PopoverBody>
        { content }
      </PopoverBody>
    </PopoverContent>
  );
};

export default React.memo(NetworkMenuContent);
