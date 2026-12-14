// SPDX-License-Identifier: LicenseRef-Blockscout

import { describe, expect, it } from 'vitest';

import parseFluentRuntimeOwnedBytecode from './parseFluentRuntimeOwnedBytecode';

const owner = '00112233445566778899aabbccddeeff00112233';

describe('Fluent runtime-owned bytecode', () => {
  it('extracts the runtime owner and leaves the wrapper payload opaque', () => {
    expect(parseFluentRuntimeOwnedBytecode(`0xef4400${ owner }deadbeef`)).toEqual({ runtimeOwner: `0x${ owner }` });
  });

  it('accepts prefixless mixed-case hexadecimal and a wrapper containing only its owner', () => {
    expect(parseFluentRuntimeOwnedBytecode(`EF4400${ owner.toUpperCase() }`)).toEqual({ runtimeOwner: `0x${ owner }` });
  });

  it.each([ '', '0x', '0xef4400', `0xef4400${ owner.slice(2) }`, `0xef4400${ owner }f`, `0xef4400${ owner }zz`, `0xef5200${ owner }` ])(
    'rejects malformed or unrelated bytecode %s', (value) => {
      expect(parseFluentRuntimeOwnedBytecode(value)).toBeNull();
    },
  );
});
