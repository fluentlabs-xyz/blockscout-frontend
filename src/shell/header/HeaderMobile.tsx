// SPDX-License-Identifier: LicenseRef-Blockscout

import { Box, Flex } from '@chakra-ui/react';
import dynamic from 'next/dynamic';
import React from 'react';

import Burger from 'src/shell/header/Burger';

import NetworkLogo from 'src/slices/chain/logo/NetworkLogo';
import SearchBarMobile from 'src/slices/search/components/search-bar/SearchBarMobile';

import UserProfileAuth0 from 'src/features/account/components/user-profile/auth0/UserProfileMobile';
import UserWalletMobile from 'src/features/account/components/user-profile/wallet/UserWalletMobile';
import RewardsButton from 'src/features/rewards/components/RewardsButton';

import config from 'src/config';

import { useIsSticky } from 'src/toolkit/hooks/useIsSticky';

const UserProfileDynamic = dynamic(() => import('src/features/account/components/user-profile/dynamic/UserProfile'), { ssr: false });

type Props = {
  hideSearchButton?: boolean;
  onGoToSearchResults?: (searchTerm: string) => void;
};

const HeaderMobile = ({ hideSearchButton, onGoToSearchResults }: Props) => {
  const ref = React.useRef<HTMLDivElement>(null);
  const isSticky = useIsSticky(ref, 5);

  const userProfile = (() => {
    const accountFeature = config.features.account;
    if (accountFeature.isEnabled) {
      switch (accountFeature.authProvider) {
        case 'auth0':
          return <UserProfileAuth0/>;
        case 'dynamic':
          return <UserProfileDynamic/>;
        default:
          return null;
      }
    }
    if (config.features.web3Wallet.isEnabled) {
      return <UserWalletMobile/>;
    }
  })();

  return (
    <Box
      ref={ ref }
      bgColor={{ _light: 'white', _dark: 'black' }}
      display={{ base: 'block', lg: 'none' }}
      position="sticky"
      top="-1px"
      left={ 0 }
      zIndex="sticky2"
      pt="1px"
      height="56px"
    >
      <Flex
        as="header"
        paddingX={ 3 }
        paddingY={ 2 }
        bgColor={{ _light: 'white', _dark: 'black' }}
        width="100%"
        alignItems="center"
        transitionProperty="box-shadow"
        transitionDuration="slow"
        boxShadow={ isSticky ? 'md' : 'none' }
      >
        <Burger/>
        <NetworkLogo ml={ 2 } mr="auto"/>
        <Flex columnGap={ 2 }>
          { config.features.rewards.isEnabled && <RewardsButton/> }
          { userProfile }
        </Flex>
      </Flex>
      { !hideSearchButton && <SearchBarMobile onGoToSearchResults={ onGoToSearchResults }/> }
    </Box>
  );
};

export default React.memo(HeaderMobile);
