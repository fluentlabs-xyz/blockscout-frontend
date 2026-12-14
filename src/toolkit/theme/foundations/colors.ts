// SPDX-License-Identifier: LicenseRef-Blockscout

import { defaultsDeep } from 'es-toolkit/compat';

import config from 'src/config';

import { DEFAULT_THEME_COLORS, PALETTE_COLORS } from './colorsDefault';
import { FLUENT_PALETTE_COLORS, FLUENT_THEME_COLORS } from './fluent';

const colors = {
  ...defaultsDeep({}, config.chain.isFluent ? FLUENT_PALETTE_COLORS : {}, PALETTE_COLORS),
  theme: defaultsDeep(config.shell.topBar.colorTheme.overrides, config.chain.isFluent ? FLUENT_THEME_COLORS : {}, DEFAULT_THEME_COLORS),
};

export default colors;
