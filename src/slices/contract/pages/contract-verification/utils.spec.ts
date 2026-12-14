// SPDX-License-Identifier: LicenseRef-Blockscout
// cspell:ignore aabb

import type { FormFieldsFluent } from './types';

import { describe, expect, it } from 'vitest';

import { DEFAULT_VALUES, formatSocketErrors, prepareRequestBody } from './utils';

const fields: FormFieldsFluent = {
  ...DEFAULT_VALUES.fluent as FormFieldsFluent,
  name: 'Counter',
  compiler: [ 'v1.5.1' ],
  abi: '[]',
  repository_url: 'https://github.com/fluentlabs-xyz/contracts',
  commit_ref: 'v1.0.0',
  rust_toolchain: [ '1.93.1' ],
  manifest_path: 'contracts/counter/Cargo.toml',
  features: ' testnet\n\n debug ',
  rust_flags: '-Cpanic=abort\n-Ctarget-feature=+bulk-memory',
};

describe('Fluent verification requests', () => {
  it('serializes select values and build settings into the verifier JSON contract', () => {
    expect(prepareRequestBody(fields)).toEqual({
      contract_name: 'Counter',
      abi: [],
      compile_settings: {
        sdk_version: 'v1.5.1',
        features: [ 'testnet', 'debug' ],
        rust_flags: [ '-Cpanic=abort', '-Ctarget-feature=+bulk-memory' ],
        no_default_features: true,
        rust_toolchain: '1.93.1',
        manifest_path: 'contracts/counter/Cargo.toml',
      },
      git_source: {
        repository_url: fields.repository_url,
        commit_ref: 'v1.0.0',
      },
    });
  });

  it('sends archive content and omits unset optional compilation settings', () => {
    expect(prepareRequestBody({
      ...fields,
      source_type: [ 'archive' ],
      archive_content: 'YXJjaGl2ZQ==',
      features: '',
      rust_flags: '',
      rust_toolchain: [],
      manifest_path: '',
    })).toEqual({
      contract_name: 'Counter',
      abi: [],
      compile_settings: {
        sdk_version: 'v1.5.1',
        features: undefined,
        rust_flags: undefined,
        no_default_features: true,
        rust_toolchain: undefined,
        manifest_path: undefined,
      },
      archive_source: { content: 'YXJjaGl2ZQ==' },
    });
  });

  it('routes verifier compiler and toolchain errors to the matching form controls', () => {
    expect(formatSocketErrors({ sdk_version: [ 'Unknown SDK' ], rust_toolchain: [ 'Unsupported toolchain' ] })).toEqual([
      [ 'compiler', { message: 'Unknown SDK' } ],
      [ 'rust_toolchain', { message: 'Unsupported toolchain' } ],
    ]);
  });
});

describe('existing verification request formats', () => {
  it('retains flattened source code settings and explicit library addresses', () => {
    expect(prepareRequestBody({
      ...DEFAULT_VALUES['flattened-code'],
      method: [ 'flattened-code' ],
      compiler: [ 'v0.8.30' ],
      evm_version: [ 'prague' ],
      code: 'contract Counter {}',
      name: 'Counter',
      is_yul: false,
      is_optimization_enabled: true,
      optimization_runs: '400',
      autodetect_constructor_args: false,
      constructor_args: '00',
      libraries: [ { name: 'Math', address: '0x1234' } ],
      license_type: [ 'mit' ],
    })).toEqual({
      compiler_version: 'v0.8.30',
      evm_version: 'prague',
      source_code: 'contract Counter {}',
      contract_name: 'Counter',
      is_yul_contract: false,
      is_optimization_enabled: true,
      optimization_runs: '400',
      autodetect_constructor_args: false,
      constructor_args: '00',
      libraries: { Math: '0x1234' },
      license_type: 'mit',
    });
  });

  it('omits blank flattened contract names and libraries and defaults the license', () => {
    expect(prepareRequestBody({
      ...DEFAULT_VALUES['flattened-code'],
      method: [ 'flattened-code' ],
      name: '',
      libraries: [ { name: '', address: '' } ],
    })).toMatchObject({ contract_name: undefined, libraries: undefined, license_type: 'none' });
  });

  it('keeps standard JSON input as multipart data with zk compiler selection and file names', () => {
    const file = new File([ '{"sources":{}}' ], 'input.json', { type: 'application/json' });
    const body = prepareRequestBody({
      ...DEFAULT_VALUES['standard-input'],
      method: [ 'standard-input' ],
      name: 'Counter',
      compiler: [ 'v0.8.30' ],
      zk_compiler: [ 'v1.5.0' ],
      autodetect_constructor_args: true,
      constructor_args: 'aabb',
      sources: [ file ],
    }) as FormData;

    expect(body.get('compiler_version')).toBe('v0.8.30');
    expect(body.get('zk_compiler_version')).toBe('v1.5.0');
    expect(body.get('contract_name')).toBe('Counter');
    expect(body.get('autodetect_constructor_args')).toBe('true');
    expect(body.get('constructor_args')).toBe('aabb');
    expect(body.get('license_type')).toBe('none');
    expect(body.get('files[0]')).toEqual(file);
  });

  it('keeps multipart source files, optimizer settings and serialized libraries', () => {
    const file = new File([ 'contract Counter {}' ], 'Counter.sol');
    const body = prepareRequestBody({
      ...DEFAULT_VALUES['multi-part'],
      method: [ 'multi-part' ],
      compiler: [ 'v0.8.30' ],
      evm_version: [ 'prague' ],
      is_optimization_enabled: true,
      optimization_runs: '400',
      libraries: [ { name: 'Math', address: '0x1234' } ],
      sources: [ file ],
    }) as FormData;

    expect(body.get('compiler_version')).toBe('v0.8.30');
    expect(body.get('evm_version')).toBe('prague');
    expect(body.get('is_optimization_enabled')).toBe('true');
    expect(body.get('optimization_runs')).toBe('400');
    expect(body.get('libraries')).toBe('{"Math":"0x1234"}');
    expect(body.get('files[0]')).toEqual(file);
  });

  it('omits optimizer runs and libraries when multipart compilation does not use them', () => {
    const body = prepareRequestBody({
      ...DEFAULT_VALUES['multi-part'],
      method: [ 'multi-part' ],
      compiler: [ 'v0.8.30' ],
      is_optimization_enabled: false,
      libraries: [],
      sources: [],
    }) as FormData;

    expect(body.get('is_optimization_enabled')).toBe('false');
    expect(body.has('optimization_runs')).toBe(false);
    expect(body.has('libraries')).toBe(false);
  });

  it('retains Vyper source code and constructor arguments', () => {
    expect(prepareRequestBody({
      ...DEFAULT_VALUES['vyper-code'],
      method: [ 'vyper-code' ],
      compiler: [ 'v0.4.3' ],
      evm_version: [ 'prague' ],
      code: '# @version 0.4.3',
      name: 'Counter',
      constructor_args: 'aabb',
    })).toEqual({
      compiler_version: 'v0.4.3',
      evm_version: 'prague',
      source_code: '# @version 0.4.3',
      contract_name: 'Counter',
      constructor_args: 'aabb',
      license_type: 'none',
    });
  });

  it('keeps Vyper sources and interfaces in separate multipart fields', () => {
    const source = new File([ '# @version 0.4.3' ], 'Counter.vy');
    const api = new File([ 'interface Counter:' ], 'ICounter.vyi');
    const body = prepareRequestBody({
      ...DEFAULT_VALUES['vyper-multi-part'],
      method: [ 'vyper-multi-part' ],
      compiler: [ 'v0.4.3' ],
      evm_version: [ 'prague' ],
      sources: [ source ],
      interfaces: [ api ],
    }) as FormData;

    expect(body.get('compiler_version')).toBe('v0.4.3');
    expect(body.get('evm_version')).toBe('prague');
    expect(body.get('license_type')).toBe('none');
    expect(body.get('files[0]')).toEqual(source);
    expect(body.get('interfaces[0]')).toEqual(api);
  });

  it('keeps the Vyper standard JSON input upload format', () => {
    const file = new File([ '{}' ], 'input.json');
    const body = prepareRequestBody({
      ...DEFAULT_VALUES['vyper-standard-input'],
      method: [ 'vyper-standard-input' ],
      compiler: [ 'v0.4.3' ],
      sources: [ file ],
      license_type: [ 'mit' ],
    }) as FormData;

    expect(body.get('compiler_version')).toBe('v0.4.3');
    expect(body.get('license_type')).toBe('mit');
    expect(body.get('files[0]')).toEqual(file);
  });

  it('retains Stylus version, repository, commit and path prefix', () => {
    expect(prepareRequestBody({
      ...DEFAULT_VALUES['stylus-github-repository'],
      method: [ 'stylus-github-repository' ],
      compiler: [ 'v0.6.3' ],
      repository_url: 'https://github.com/example/contracts',
      commit_hash: 'abc123',
      path_prefix: 'contracts/counter',
    })).toEqual({
      cargo_stylus_version: 'v0.6.3',
      repository_url: 'https://github.com/example/contracts',
      commit: 'abc123',
      path_prefix: 'contracts/counter',
      license_type: 'none',
    });
  });
});
