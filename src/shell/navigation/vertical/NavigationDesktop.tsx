// SPDX-License-Identifier: LicenseRef-Blockscout

import { Flex, Box, VStack } from '@chakra-ui/react';
import React from 'react';

// import type { NavItem } from 'src/shell/navigation/types';
// import { useAppContext } from 'src/shell/app/context';
import useNavItems, { isGroupItem } from 'src/shell/navigation/useNavItems';
import NavLink from 'src/shell/navigation/vertical/NavLink';
import NavLinkGroup from 'src/shell/navigation/vertical/NavLinkGroup';

import NetworkLogo from 'src/slices/chain/logo/NetworkLogo';

import useIsAuth from 'src/features/account/hooks/useIsAuth';
import NavLinkRewards from 'src/features/rewards/components/NavLinkRewards';
import RollupStageBadge from 'src/features/rollup/common/components/RollupStageBadge';

import * as cookies from 'src/shared/storage/cookies';
import IconSvg from 'src/sprite/SpriteIcon';

// import { useColorModeValue } from 'src/toolkit/chakra/color-mode';

const NavigationDesktop = () => {
  const { mainNavItems, accountNavItems } = useNavItems();
  // const [subLinks, setSubLinks] = useState<NavItem[] | NavItem[][] | null>(null)
  // const [open, setOpen] = useState(false)
  // const navBg = useColorModeValue('white', 'grey.10')
  // const borderColor = useColorModeValue('transparent', 'rgba(255, 255, 255, 0.30)')

  const isAuth = useIsAuth();

  const [ isCollapsed, setCollapsedState ] = React.useState<boolean | undefined>();

  const handleTogglerClick = React.useCallback(() => {
    setCollapsedState((flag) => !flag);
    cookies.set(cookies.NAMES.NAV_BAR_COLLAPSED, isCollapsed ? 'false' : 'true');
  }, [ isCollapsed ]);

  const handleContainerClick = React.useCallback((event: React.MouseEvent) => {
    if (event.target === event.currentTarget) {
      handleTogglerClick();
    }
  }, [ handleTogglerClick ]);

  const isExpanded = isCollapsed === false;

  // const onMouseOver = (subItems: NavItem[] | NavItem[][] | null) => {
  //   setSubLinks(subItems)
  // }
  return (
    <Flex
      display={{ base: 'none', lg: 'flex' }}
      className="group"
      position="relative"
      flexDirection="column"
      alignItems="stretch"
      borderRight="1px solid"
      borderColor="border.divider"
      px={{ lg: isExpanded ? 6 : 4, xl: isCollapsed ? 4 : 6 }}
      pt={ 12 }
      pb={ 6 }
      width={{ lg: isExpanded ? '260px' : '92px', xl: isCollapsed ? '92px' : '260px' }}
      minWidth={{ lg: isExpanded ? '260px' : '92px', xl: isCollapsed ? '92px' : '260px' }}
      onClick={ handleContainerClick }
      transitionProperty="width, padding"
      transitionDuration="normal"
      transitionTimingFunction="ease"
    >
      <RollupStageBadge position="absolute" ml={{ lg: isExpanded ? 3 : '10px', xl: isCollapsed ? '10px' : 3 }} top="34px"/>
      <Box
        as="header"
        display="flex"
        justifyContent="flex-start"
        alignItems="center"
        flexDirection="row"
        w="100%"
        pl={ isCollapsed ? '18px' : '14px' }
        h={ 10 }
        transitionProperty="padding"
        transitionDuration="normal"
        transitionTimingFunction="ease"
      >
        <NetworkLogo isCollapsed={ isCollapsed }/>
      </Box>
      <Box as="nav" mt={ 6 } w="100%">
        <VStack as="ul" gap="1" alignItems="flex-start">
          { mainNavItems.map((item) => {
            if (isGroupItem(item)) {
              return <NavLinkGroup key={ item.text } item={ item } isCollapsed={ isCollapsed }/>;
            } else {
              return <NavLink isMainNav key={ item.text } item={ item } isCollapsed={ isCollapsed }/>;
            }
          }) }
        </VStack>
      </Box>
      { isAuth && (
        <Box as="nav" borderTopWidth="1px" borderColor="border.divider" w="100%" mt={ 3 } pt={ 3 }>
          <VStack as="ul" gap="1" alignItems="flex-start">
            <NavLinkRewards isCollapsed={ isCollapsed }/>
            { accountNavItems.map((item) => <NavLink key={ item.text } item={ item } isCollapsed={ isCollapsed }/>) }
          </VStack>
        </Box>
      ) }
      <IconSvg
        name="arrows/east-mini"
        width={ 6 }
        height={ 6 }
        _hover={{ color: 'hover' }}
        borderRadius="base"
        bgColor={{ base: 'white', _dark: 'black' }}
        color={{ base: 'blackAlpha.400', _dark: 'whiteAlpha.400' }}
        borderWidth="1px"
        borderColor="border.divider"
        transform={{ lg: isExpanded ? 'rotate(0)' : 'rotate(180deg)', xl: isCollapsed ? 'rotate(180deg)' : 'rotate(0)' }}
        transformOrigin="center"
        position="absolute"
        top="104px"
        left={{ lg: isExpanded ? '246px' : '80px', xl: isCollapsed ? '80px' : '246px' }}
        cursor="pointer"
        onClick={ handleTogglerClick }
        aria-label="Expand/Collapse menu"
        display="none"
        _groupHover={{ display: 'block' }}
        transitionProperty="transform, left"
        transitionDuration="normal"
        transitionTimingFunction="ease"
      />
    </Flex>
  );
};

export default NavigationDesktop;
