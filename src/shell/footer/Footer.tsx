// SPDX-License-Identifier: LicenseRef-Blockscout

import type { GridProps, HTMLChakraProps } from '@chakra-ui/react';
import { Box, Grid, Text, VStack } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import React from 'react';

import type { CustomLinksGroup } from 'src/shell/footer/types';

import useFetch from 'src/api/hooks/useFetch';
import type { ResourceError } from 'src/api/resources/index';

import FooterLinkItem from 'src/shell/footer/FooterLinkItem';

import NetworkLogo from 'src/slices/chain/logo/NetworkLogo';

import NetworkAddToWallet from 'src/features/web3-wallet/components/NetworkAddToWallet';
import useProvider from 'src/features/web3-wallet/hooks/useProvider';

import config from 'src/config';
import useIsMobile from 'src/shared/hooks/useIsMobile';
import IconSvg from 'src/sprite/SpriteIcon';

import { useColorModeValue } from 'src/toolkit/chakra/color-mode';
import { Link } from 'src/toolkit/chakra/link';
import { Skeleton } from 'src/toolkit/chakra/skeleton';

const MAX_LINKS_COLUMNS = 4;

const BLOCKSCOUT_LINKS = [
  {
    icon: 'social/git' as const,
    iconSize: '20px',
    text: 'GitHub',
    url: 'https://github.com/fluentlabs-xyz',
  },
  {
    icon: 'social/twitter' as const,
    iconSize: '18px',
    text: 'X (ex-Twitter)',
    url: 'https://twitter.com/fluentxyz',
  },
  {
    icon: 'social/discord' as const,
    iconSize: '24px',
    text: 'Discord',
    url: 'https://discord.com/invite/fluentxyz',
  },
];

const Footer = () => {
  const logoColor = useColorModeValue('blue.600', 'white');

  const web3 = useProvider();
  const isMobile = useIsMobile();

  const hasAddChainButton = Boolean(
    web3.data?.provider &&
    web3.data?.wallet &&
    config.chain.rpcUrls.length &&
    config.features.web3Wallet.isEnabled &&
    !config.features.multichain.isEnabled &&
    !isMobile,
  );
  const fetch = useFetch();

  const { isPlaceholderData, data: linksData } = useQuery<unknown, ResourceError<unknown>, Array<CustomLinksGroup>>({
    queryKey: [ 'footer-links' ],
    queryFn: async() => fetch(config.shell.footer.links || '', undefined, { resource: 'footer-links' }),
    enabled: Boolean(config.shell.footer.links),
    staleTime: Infinity,
    placeholderData: [],
  });

  const colNum = isPlaceholderData ? 1 : Math.min(linksData?.length || Infinity, MAX_LINKS_COLUMNS) + 1;

  const renderBlockscoutInfo = React.useCallback((gridArea?: GridProps['gridArea']) => {
    return (
      <Box gridArea={ gridArea }>
        <Box fontSize="xs" lineHeight="32px" color="text">
          <Text>
            Made with{ ' ' }
            <Link
              noIcon
              href="https://www.blockscout.com"
              external
              display="inline-flex"
              verticalAlign="middle"
              color={ logoColor }
              _hover={{ color: 'cyan.200' }}
            >
              <IconSvg
                name="networks/logo-placeholder"
                width="80px"
                height="32px"
              />
            </Link>
            { ' ' }(GPLv3). Based on blockscout/frontend.{ ' ' }
            <Link
              noIcon
              external
              href="https://github.com/fluentlabs-xyz/blockscout-frontend"
              color={ logoColor }
              _hover={{ color: 'cyan.200' }}
            >
              Modified by Fluent Labs.
            </Link>
          </Text>
        </Box>
        <Box mt={ 2 } alignItems="start" fontSize="xs" lineHeight={ 2 }>
          <Text height="32px">
            Copyright © Blockscout Limited 2023-{ (new Date()).getFullYear() }
          </Text>
        </Box>
      </Box>
    );
  }, [ logoColor ]);

  const containerProps: HTMLChakraProps<'div'> = {
    as: 'footer',
    borderTopWidth: '1px',
    borderTopColor: 'border.divider',
  };

  const contentProps: GridProps = {
    px: { base: 4, lg: config.shell.navigation.layout === 'horizontal' ? 6 : 12, '2xl': 6 },
    py: { base: 4, lg: 8 },
  };

  if (config.shell.footer.links) {
    return (
      <Box { ...containerProps }>
        <Grid { ...contentProps }>
          { hasAddChainButton && <NetworkAddToWallet source="Footer"/> }
          <div>
            { renderBlockscoutInfo() }
          </div>
          <Grid
            gap={{ base: 6, lg: colNum === MAX_LINKS_COLUMNS + 1 ? 2 : 8, xl: 12 }}
            gridTemplateColumns={{
              base: 'repeat(auto-fill, 160px)',
              lg: `repeat(${ colNum }, 135px)`,
              xl: `repeat(${ colNum }, 160px)`,
            }}
            justifyContent={{ lg: 'flex-end' }}
            mt={{ base: 8, lg: 0 }}
          >
            {
              ([
                { title: 'Blockscout', links: BLOCKSCOUT_LINKS },
                ...(linksData || []),
              ])
                .slice(0, colNum)
                .map(linkGroup => (
                  <Box key={ linkGroup.title }>
                    <Skeleton fontWeight={ 500 } mb={ 3 } display="inline-block" loading={ !isPlaceholderData }>{ linkGroup.title }</Skeleton>
                    <VStack alignItems="start" flexDirection={{ lg: 'row', sm: 'column' }} gap={ 1 }>
                      { linkGroup.links.map(link => <FooterLinkItem { ...link } key={ link.text } isLoading={ isPlaceholderData }/>) }
                    </VStack>
                  </Box>
                ))
            }
          </Grid>
        </Grid>
      </Box>
    );
  }

  return (
    <Box display="flex" flexDirection="column" gap={ 2 } px={ 12 }>
      <Box
        { ...containerProps }
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        width="100%"
        flexDirection={{ lg: 'row', sm: 'column', smDown: 'column' }}
      >
        <Box
          { ...contentProps }
          display="flex"
          justifyContent="center"
          flexDirection="column"
          gap={ 5 }
        >
          <NetworkLogo/>
          { hasAddChainButton && <NetworkAddToWallet source="Footer"/> }
        </Box>

        { renderBlockscoutInfo() }

        <Box
          { ...contentProps }
          display="flex"
          justifyContent="flex-end"
        >
          <Grid
            display="flex"
            alignContent="start"
            justifyContent={{ lg: 'flex-end' }}
            gap={ 8 }
            mt={{ base: 8, lg: 0 }}
            flexDirection={{ lg: 'row', sm: 'column', smDown: 'column' }}
          >
            { BLOCKSCOUT_LINKS.map(link => <FooterLinkItem { ...link } key={ link.text }/>) }
          </Grid>
        </Box>
      </Box>
    </Box>
  );
};

export default React.memo(Footer);
