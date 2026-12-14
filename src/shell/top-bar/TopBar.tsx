// SPDX-License-Identifier: LicenseRef-Blockscout

import { Flex, Separator, Box, HStack } from '@chakra-ui/react';
import React from 'react';

import { CONTENT_MAX_WIDTH } from 'src/shell/layout/utils';
import NetworkMenu from 'src/shell/top-bar/chain-menu/ChainMenu';
import TopBarStats from 'src/shell/top-bar/TopBarStats';

import DeFiDropdown from 'src/features/defi-dropdown/components/DeFiDropdown';

import config from 'src/config';

const TopBar = () => {
  const hasDeFiDropdown = Boolean(config.features.deFiDropdown.isEnabled);

  return (
    // not ideal if scrollbar is visible, but better than having a horizontal scroll
    <Box bgColor={{ _light: 'transparent', _dark: 'black' }} position="sticky" left={ 0 } width="100%" maxWidth="100vw">
      <Flex
        py={ 2 }
        px={{ base: '34px', lg: 12 }}
        m="0 auto"
        justifyContent="space-between"
        alignItems="center"
        maxW={ `${ CONTENT_MAX_WIDTH }px` }
      >
        <HStack gap={ 0 } fontSize="xs">
          { Boolean(config.shell.topBar.chainMenu.items || config.features.multichain.isEnabled) && <NetworkMenu/> }
          { !config.features.multichain.isEnabled ? <TopBarStats/> : <div/> }
        </HStack>
        <HStack
          alignItems="center"
          separator={ <Separator mx={{ base: 2, lg: 3 }} height={ 4 }/> }
        >
          { hasDeFiDropdown && (
            <HStack>
              { hasDeFiDropdown && <DeFiDropdown/> }
            </HStack>
          ) }
        </HStack>
      </Flex>
    </Box>
  );
};

export default React.memo(TopBar);
