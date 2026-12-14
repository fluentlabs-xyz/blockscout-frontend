// SPDX-License-Identifier: LicenseRef-Blockscout

import { Box, Flex, createListCollection } from '@chakra-ui/react';
import React from 'react';

import type { schemas } from '@blockscout/api-types';

import AddressEntity from 'src/slices/address/components/entity/AddressEntity';
import ContractDetailsVerificationButton from 'src/slices/contract/pages/details/code/ContractDetailsVerificationButton';
import parseFluentRuntimeOwnedBytecode from 'src/slices/contract/pages/details/code/parseFluentRuntimeOwnedBytecode';

import config from 'src/config';
import RawDataSnippet from 'src/shared/data/RawDataSnippet';
import hexToUtf8 from 'src/shared/data/transformers/hex-to-utf8';
import { route } from 'src/shared/router/routes';
import CopyToClipboard from 'src/shared/texts/CopyToClipboard';

import { Button } from 'src/toolkit/chakra/button';
import { Link } from 'src/toolkit/chakra/link';
import type { SelectOption } from 'src/toolkit/chakra/select';
import { Select } from 'src/toolkit/chakra/select';
import { Skeleton } from 'src/toolkit/chakra/skeleton';

type Address = schemas['Address'];

const OPTIONS = [
  { label: 'Hex', value: 'Hex' as const },
  { label: 'UTF-8', value: 'UTF-8' as const },
];

const collection = createListCollection<SelectOption>({
  items: OPTIONS,
});

export type DataType = (typeof OPTIONS)[number]['value'];

interface Props {
  bytecode: string;
  isLoading: boolean;
  addressData: Address;
  showVerificationButton?: boolean;
}

const SYMBOLS_TO_CHECK = 500;
const HEX_SELECTION: Array<DataType> = [ 'Hex' ];
const UTF8_SELECTION: Array<DataType> = [ 'UTF-8' ];

const ContractDetailsDeployedByteCode = ({ bytecode, isLoading, addressData, showVerificationButton }: Props) => {
  const [ selection, setSelection ] = React.useState<{ bytecode: string; value: Array<DataType> }>();
  const [ rawWrapperBytecode, setRawWrapperBytecode ] = React.useState<string>();

  const showSelect = React.useMemo(() => {
    if (isLoading || !config.slices.contract.decodedBytecodeEnabled || addressData.is_verified) {
      return false;
    }
    return hexToUtf8(bytecode.slice(0, SYMBOLS_TO_CHECK * 2 + 2)).includes('scilla_version 0');
  }, [ bytecode, isLoading, addressData.is_verified ]);

  const defaultSelection = showSelect ? UTF8_SELECTION : HEX_SELECTION;
  const selectedDataType = selection?.bytecode === bytecode ? selection.value : defaultSelection;
  const isRawWrapperVisible = rawWrapperBytecode === bytecode;

  const handleSelectValueChange = React.useCallback(({ value }: { value: Array<string> }) => {
    setSelection({ bytecode, value: value as Array<DataType> });
  }, [ bytecode ]);

  const toggleRawWrapperVisibility = React.useCallback(() => {
    setRawWrapperBytecode((current) => current === bytecode ? undefined : bytecode);
  }, [ bytecode ]);

  const content = selectedDataType[0] === 'UTF-8' ? hexToUtf8(bytecode) : bytecode;
  const parsedRuntimeOwnedBytecode = React.useMemo(() => parseFluentRuntimeOwnedBytecode(bytecode), [ bytecode ]);

  const runtimeOwnedContent = parsedRuntimeOwnedBytecode ? (
    <Flex flexDir="column" rowGap={ 4 }>
      <Box>
        <Box fontWeight={ 600 } mb={ 2 }>Runtime-owned contract</Box>
        <Box>This account uses Fluent runtime-owned bytecode (OwnableAccount wrapper).</Box>
        <Box>The executable bytecode is provided by its runtime owner, not stored here as plain bytecode.</Box>
      </Box>
      <Flex flexDir="column" rowGap={ 3 }>
        <Box>
          <Box as="span" fontWeight={ 500 } mr={ 2 }>Runtime owner:</Box>
          <AddressEntity
            address={{ hash: parsedRuntimeOwnedBytecode.runtimeOwner }}
            noIcon
            display="inline-flex"
            verticalAlign="top"
            truncation="dynamic"
          />
        </Box>
        <Box>
          <Box as="span" fontWeight={ 500 } mr={ 2 }>Executable bytecode source:</Box>
          <Link href={ route({ pathname: '/address/[hash]', query: { hash: parsedRuntimeOwnedBytecode.runtimeOwner, tab: 'contract_bytecode' } }) }>
            Open owner bytecode page
          </Link>
        </Box>
        <Flex alignItems="center" flexWrap="wrap" columnGap={ 3 } rowGap={ 2 }>
          <Box as="span" fontWeight={ 500 }>Raw stored code:</Box>
          <Button
            size="sm"
            variant="outline"
            colorPalette="cyan"
            onClick={ toggleRawWrapperVisibility }
          >
            { isRawWrapperVisible ? 'Hide raw wrapper bytes' : 'View raw wrapper bytes' }
          </Button>
        </Flex>
        { isRawWrapperVisible && (
          <RawDataSnippet
            data={ bytecode }
            textareaMaxHeight="220px"
            textareaMinHeight="auto"
            contentProps={{ mt: 1 }}
          />
        ) }
      </Flex>
    </Flex>
  ) : null;

  const beforeSlot = (
    <Flex alignItems="center" flexWrap="wrap" mb={ 3 } columnGap={ 3 } rowGap={ 1 }>
      <Skeleton fontWeight={ 500 } loading={ isLoading }>Deployed bytecode</Skeleton>
      <Flex alignItems="center" flexGrow={ 1 }>
        { showSelect && (
          <Select
            collection={ collection }
            placeholder="Select type"
            value={ selectedDataType }
            onValueChange={ handleSelectValueChange }
            w="100px"
            loading={ isLoading }
          />
        ) }
        { showVerificationButton && !parsedRuntimeOwnedBytecode && (
          <ContractDetailsVerificationButton
            isLoading={ isLoading }
            addressHash={ addressData.hash }
            ml="auto"
            mr={ 3 }
          />
        ) }
        <CopyToClipboard text={ content } isLoading={ isLoading } ml={ showVerificationButton ? 0 : 'auto' }/>
      </Flex>
    </Flex>

  );

  return (
    <RawDataSnippet
      data={ runtimeOwnedContent ?? content }
      beforeSlot={ beforeSlot }
      textareaMaxHeight="300px"
      isLoading={ isLoading }
      showCopy={ false }
    />
  );
};

export default React.memo(ContractDetailsDeployedByteCode);
