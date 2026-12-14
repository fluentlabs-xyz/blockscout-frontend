// SPDX-License-Identifier: LicenseRef-Blockscout

import { Flex, Text, useToken } from '@chakra-ui/react';
import type { UseQueryResult } from '@tanstack/react-query';
import React from 'react';

import type { schemas } from '@blockscout/api-types';
import type * as contractsInfo from '@blockscout/contracts-info-types';
import type { MetadataTag as EntityTag } from 'src/features/address-metadata/components/tag/types';
import type { SmartContract } from 'src/slices/contract/types/api';
import { getTokenTypeName, isFungibleTokenType } from 'src/slices/token/utils/token-types';

import type { ResourceError } from 'src/api/resources/index';

import AccountActionsMenu from 'src/shell/page/actions-menu/ActionsMenu';
import PageTitle from 'src/shell/page/title/PageTitle';

import AddressEntity from 'src/slices/address/components/entity/AddressEntity';
import AddressAlerts from 'src/slices/address/pages/details/info/AddressAlerts';
import AddressQrCode from 'src/slices/address/pages/details/info/AddressQrCode';
import { getFluentContractTags } from 'src/slices/contract/utils/fluent-contract-tags';
import * as TokenEntity from 'src/slices/token/components/entity/TokenEntity';

import AppActionButton from 'src/features/address-metadata/components/AppActionButton';
import formatUserTags from 'src/features/address-metadata/components/tag/format-account-tags';
import EntityTags from 'src/features/address-metadata/components/tag/MetadataTags';
import sortEntityTags from 'src/features/address-metadata/components/tag/sort';
import useAddressMetadataInfoQuery from 'src/features/address-metadata/hooks/useAddressMetadataInfoQuery';
import { getAppActionData } from 'src/features/address-metadata/utils/get-app-action-data';
import NetworkExplorers from 'src/features/alternative-explorers/components/AlternativeExplorers';
import { useMultichainContext } from 'src/features/multichain/context';
import TokenActionButton from 'src/features/token-action-button/components/TokenActionButton';
import { isTokenActionButtonHidden } from 'src/features/token-action-button/utils/is-token-action-button-hidden';
import TokenVerifiedInfo from 'src/features/verified-tokens/pages/token/TokenVerifiedInfo';
import AddressAddToWallet from 'src/features/web3-wallet/components/TokenAddToWallet';

import config from 'src/config';
import { getFeaturePayload } from 'src/config/utils/features';
import formatPublicTags from 'src/shared/entities/formatPublicTags';
import IconSvg from 'src/sprite/SpriteIcon';

import { Tooltip } from 'src/toolkit/chakra/tooltip';
import { stripTrailingSlash } from 'src/toolkit/utils/url';

type Address = schemas['Address'];
type TokenInfo = schemas['Token'];
type TTokenVerifiedInfo = contractsInfo.TokenInfo;

const PREDEFINED_TAG_PRIORITY = 100;

interface Props {
  tokenQuery: UseQueryResult<TokenInfo, ResourceError<unknown>>;
  addressQuery: UseQueryResult<Address, ResourceError<unknown>>;
  contractQuery?: UseQueryResult<SmartContract, ResourceError<unknown>>;
  verifiedInfoQuery: UseQueryResult<TTokenVerifiedInfo, ResourceError<unknown>>;
  hash: string;
}

const TokenPageTitle = ({ tokenQuery, addressQuery, contractQuery, verifiedInfoQuery, hash }: Props) => {
  const multichainContext = useMultichainContext();
  const addressHash = !tokenQuery.isPlaceholderData ? (tokenQuery.data?.address_hash || '') : '';

  const addressesForMetadataQuery = React.useMemo(() => ([ hash ].filter(Boolean)), [ hash ]);
  const addressMetadataQuery = useAddressMetadataInfoQuery(addressesForMetadataQuery);
  const addressMetadataTags = addressMetadataQuery.data?.addresses?.[hash.toLowerCase()]?.tags;
  const appActionData = !config.chain.isFluent && getAppActionData(addressMetadataTags);
  const hasTokenActionButton = config.features.tokenActionButton.isEnabled &&
    tokenQuery.data?.type === 'ERC-20' &&
    !addressMetadataQuery.isLoading &&
    !isTokenActionButtonHidden(addressMetadataTags);

  const isLoading = tokenQuery.isPlaceholderData ||
    addressQuery.isPlaceholderData ||
    (config.features.verifiedTokens.isEnabled && verifiedInfoQuery.isPending);

  const tokenSymbolText = tokenQuery.data?.symbol ? ` (${ tokenQuery.data.symbol })` : '';

  const [ bridgedTokenTagBgColor ] = useToken('colors', 'blue.500');
  const [ bridgedTokenTagTextColor ] = useToken('colors', 'white');
  const bridgedTokensFeature = getFeaturePayload(config.features.bridgedTokens);

  const originChain = bridgedTokensFeature && tokenQuery.data?.origin_chain_id ?
    bridgedTokensFeature.chains.find(({ id }) => id === tokenQuery.data?.origin_chain_id) :
    undefined;
  const foreignAddress = tokenQuery.data?.is_bridged ? tokenQuery.data?.foreign_address : undefined;
  const originTokenUrl = foreignAddress && originChain ?
    `${ stripTrailingSlash(originChain.base_url) }/${ foreignAddress }` :
    undefined;

  const tags: Array<EntityTag> = React.useMemo(() => {
    return [
      tokenQuery.data ? {
        slug: tokenQuery.data?.type || 'token',
        name: getTokenTypeName(tokenQuery.data.type, multichainContext?.chain?.app_config),
        tagType: 'custom' as const,
        ordinal: PREDEFINED_TAG_PRIORITY,
      } : undefined,
      bridgedTokensFeature && tokenQuery.data?.is_bridged ?
        {
          slug: 'bridged',
          name: 'Bridged',
          tagType: 'custom' as const,
          ordinal: PREDEFINED_TAG_PRIORITY,
          meta: { bgColor: bridgedTokenTagBgColor, textColor: bridgedTokenTagTextColor },
        } :
        undefined,
      ...formatPublicTags(addressQuery.data?.public_tags),
      ...formatUserTags(addressQuery.data),
      verifiedInfoQuery.data?.projectSector ?
        { slug: verifiedInfoQuery.data.projectSector, name: verifiedInfoQuery.data.projectSector, tagType: 'custom' as const, ordinal: -30 } :
        undefined,
      ...(addressMetadataQuery.data?.addresses?.[hash.toLowerCase()]?.tags.filter(tag => tag.tagType !== 'note') || []),
      ...getFluentContractTags(contractQuery?.data?.deployed_bytecode),
    ].filter(Boolean).sort(sortEntityTags);
  }, [
    addressMetadataQuery.data?.addresses,
    addressQuery.data,
    bridgedTokenTagBgColor,
    bridgedTokenTagTextColor,
    bridgedTokensFeature,
    tokenQuery.data,
    verifiedInfoQuery.data?.projectSector,
    hash,
    multichainContext?.chain?.app_config,
    contractQuery?.data?.deployed_bytecode,
  ]);

  const contentAfter = (
    <>
      { tokenQuery.data && <TokenEntity.Reputation value={ tokenQuery.data.reputation } ml={ 0 }/> }
      { verifiedInfoQuery.data?.tokenAddress && (
        <Tooltip content={ `Information on this token has been verified by ${ config.chain.name }` }>
          <IconSvg name="certified" color="green.500" boxSize={ 6 } cursor="pointer"/>
        </Tooltip>
      ) }
      <Flex alignItems="center" justifyContent="space-between" flexGrow={ 1 } flexWrap="wrap" gap={ 3 }>
        <EntityTags
          isLoading={ isLoading || (config.features.addressMetadata.isEnabled && addressMetadataQuery.isPending) }
          tags={ tags }
          addressHash={ addressQuery.data?.hash }
          flexGrow={ 1 }
        />
        { hasTokenActionButton && <TokenActionButton tokenHash={ hash } isLoading={ tokenQuery.isPlaceholderData }/> }
        { !hasTokenActionButton && appActionData && (
          <AppActionButton
            data={ appActionData }
            addressHash={ hash }
            source={ isFungibleTokenType(tokenQuery.data?.type, multichainContext?.chain?.app_config) ? 'Token' : 'NFT collection' }
          />
        ) }
      </Flex>
    </>
  );

  const secondRow = (
    <Flex flexDir="column" w="100%" minW={ 0 } rowGap={ 2 }>
      <Flex alignItems="center" w="100%" minW={ 0 } columnGap={ 2 } rowGap={ 2 } flexWrap={{ base: 'wrap', lg: 'nowrap' }}>
        { addressQuery.data && (
          <AddressEntity
            address={{ ...addressQuery.data, name: '' }}
            isLoading={ isLoading }
            variant="subheading"
            icon={ multichainContext?.chain ? {
              shield: { name: 'pie_chart', isLoading },
            } : undefined }
          />
        ) }
        { !isLoading && tokenQuery.data && <AddressAddToWallet token={ tokenQuery.data } variant="button"/> }
        { addressQuery.data && <AddressQrCode hash={ addressQuery.data.hash } isLoading={ isLoading }/> }
        <AccountActionsMenu isLoading={ isLoading }/>
        <Flex ml={{ base: 0, lg: 'auto' }} columnGap={ 2 } flexGrow={{ base: 1, lg: 0 }}>
          <TokenVerifiedInfo verifiedInfoQuery={ verifiedInfoQuery }/>
          <NetworkExplorers type="token" pathParam={ addressHash } ml={{ base: 'auto', lg: 0 }}/>
        </Flex>
      </Flex>
      { originTokenUrl && foreignAddress && (
        <Flex alignItems="center" columnGap={ 2 } rowGap={ 1 } flexWrap="wrap">
          <Text color="text.secondary" fontSize="sm" flexShrink={ 0 }>
            { `Origin token on ${ originChain?.title || 'source chain' }` }
          </Text>
          <AddressEntity
            address={{ hash: foreignAddress }}
            href={ originTokenUrl }
            isLoading={ isLoading }
            noIcon
            noHighlight
            variant="subheading"
            link={{ external: true, variant: 'secondary' }}
          />
        </Flex>
      ) }
    </Flex>
  );

  return (
    <>
      <PageTitle
        title={ `${ tokenQuery.data?.name || 'Unnamed token' }${ tokenSymbolText }` }
        isLoading={ tokenQuery.isPlaceholderData }
        beforeTitle={ tokenQuery.data ? (
          <TokenEntity.Icon
            token={ tokenQuery.data }
            isLoading={ tokenQuery.isPlaceholderData }
            variant="heading"
            chain={ multichainContext?.chain }
          />
        ) : null }
        contentAfter={ contentAfter }
        secondRow={ secondRow }
      />
      { !addressMetadataQuery.isPending && (
        <AddressAlerts
          tags={ addressMetadataQuery.data?.addresses?.[hash.toLowerCase()]?.tags }
          isScamToken={ tokenQuery.data?.reputation === 'scam' }
        />
      ) }
    </>
  );
};

export default TokenPageTitle;
