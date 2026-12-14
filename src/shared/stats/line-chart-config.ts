// SPDX-License-Identifier: LicenseRef-Blockscout

import { useToken } from '@chakra-ui/react';
import React from 'react';

import useIsMobile from 'src/shared/hooks/useIsMobile';

import { useColorModeValue } from 'src/toolkit/chakra/color-mode';
import type { LineChartConfig } from 'src/toolkit/components/charts/line';

export function useChartsConfig(): Array<LineChartConfig> {
  const lineColor = useDefaultLineColor();
  const gradient = useDefaultGradient();
  const isMobile = useIsMobile();

  return React.useMemo(() => [
    {
      type: 'line',
      color: lineColor,
      strokeWidth: isMobile ? 1 : 2,
    },
    {
      type: 'area',
      gradient,
    },
  ], [ lineColor, isMobile, gradient ]);
}

export function useDefaultLineColor() {
  const [ lineColor ] = useToken('colors', useColorModeValue('yellow.400', 'yellow.400'));
  return React.useMemo(() => lineColor, [ lineColor ]);
}

export function useDefaultGradient() {
  const [ startColor ] = useToken('colors', useColorModeValue('orange.600', 'orange.600'));
  const [ stopColor ] = useToken('colors', useColorModeValue('blackAlpha.900', 'blackAlpha.900'));
  return React.useMemo(() => ({ startColor, stopColor }), [ startColor, stopColor ]);
}
