// SPDX-License-Identifier: LicenseRef-Blockscout

import { describe, expect, it } from 'vitest';

import parseUst20CreationCode from './parseUst20CreationCode';

const textWord = (text: string) => Buffer.from(text, 'utf8').toString('hex').padEnd(64, '0');
const numberWord = (value: bigint) => value.toString(16).padStart(64, '0');
const minter = '00112233445566778899aabbccddeeff00112233';
const pauser = 'aa'.repeat(20);
const initialSupply = (BigInt(1) << BigInt(200)) + BigInt(123);

describe('UST20 creation arguments', () => {
  it('decodes all packed words without losing precision on the initial supply', () => {
    const bytecode = '0x45524320' + [
      textWord('Fluent USD'), textWord('fUSD'), numberWord(BigInt(6)), numberWord(initialSupply),
      minter.padStart(64, '0'), pauser.padStart(64, '0'), numberWord(BigInt(1)),
    ].join('');

    expect(parseUst20CreationCode(bytecode)).toEqual([
      { id: 'token_name', label: 'Token name', type: 'string', value: 'Fluent USD' },
      { id: 'token_symbol', label: 'Token symbol', type: 'string', value: 'fUSD' },
      { id: 'decimals', label: 'Decimals', type: 'number', value: '6' },
      { id: 'initial_supply', label: 'Initial supply', type: 'number', value: initialSupply.toString() },
      { id: 'minter', label: 'Minter', type: 'address', value: `0x${ minter }` },
      { id: 'pauser', label: 'Pauser', type: 'address', value: `0x${ pauser }` },
      { id: 'wrapped', label: 'Wrapped', type: 'number', value: '1' },
    ]);
  });

  it('preserves complete leading arguments when later words are truncated', () => {
    expect(parseUst20CreationCode('45524320' + textWord('A'.repeat(32)) + textWord('A') + '00')).toEqual([
      { id: 'token_name', label: 'Token name', type: 'string', value: 'A'.repeat(32) },
      { id: 'token_symbol', label: 'Token symbol', type: 'string', value: 'A' },
    ]);
  });

  it('skips malformed UTF-8 text while decoding valid numeric words', () => {
    expect(parseUst20CreationCode('45524320' + 'ff'.repeat(32) + 'fe'.repeat(32) + numberWord(BigInt(18)))).toEqual([
      { id: 'decimals', label: 'Decimals', type: 'number', value: '18' },
    ]);
  });

  it('preserves a valid empty bytes32 token name', () => {
    expect(parseUst20CreationCode('45524320' + '00'.repeat(32))).toEqual([
      { id: 'token_name', label: 'Token name', type: 'string', value: '' },
    ]);
  });

  it.each([ '', '0x', '45524320', '4552432000', '45524320ff', '4552432', '45524320zz', 'deadbeef' + textWord('A'), '45524320' + 'ff'.repeat(64) ])(
    'rejects missing or invalid creation arguments %s', (value) => {
      expect(parseUst20CreationCode(value)).toBeNull();
    },
  );
});
