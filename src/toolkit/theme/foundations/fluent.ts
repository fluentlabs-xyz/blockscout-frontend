// SPDX-License-Identifier: LicenseRef-Blockscout

export const FLUENT_PALETTE_COLORS = {
  green: {
    '500': {
      value: '#32fe6b',
    },
  },
  red: {
    '100': {
      value: '#ff7b69',
    },
  },
  pink: {
    value: '#ff8fda',
  },
  grey: {
    '10': {
      value: 'rgba(255, 255, 255, 0.10)',
    },
    '20': {
      value: 'rgba(255, 255, 255, 0.20)',
    },
    '30': {
      value: 'rgba(255, 255, 255, 0.30)',
    },
    '50': {
      value: 'rgba(255, 255, 255, 0.50)',
    },
  },
  gray: {
    '500': {
      value: 'rgba(255, 255, 255, 0.50)',
    },
    '800': {
      value: '#ffffff1a',
    },
  },
  cyan: {
    '200': {
      value: 'rgba(74, 237, 237, 1)',
    },
  },
  black: {
    value: '#000000',
  },
};

export const FLUENT_THEME_COLORS = {
  bg: {
    primary: {
      _dark: {
        value: '#000000',
      },
    },
  },
  text: {
    primary: {
      _dark: {
        value: 'rgba(255, 255, 255, 1)',
      },
    },
    secondary: {
      _dark: {
        value: 'rgba(255, 255, 255, 0.50)',
      },
    },
  },
  hover: {
    _dark: {
      value: '{colors.cyan.200}',
    },
  },
  selected: {
    option: {
      text: {
        _light: {
          value: '{colors.blue.500}',
        },
        _dark: {
          value: '{colors.blue.500}',
        },
      },
    },
  },
  icon: {
    primary: {
      _dark: {
        value: '{colors.grey.30}',
      },
    },
    secondary: {
      _dark: {
        value: '{colors.grey.30}',
      },
    },
  },
  button: {
    primary: {
      _dark: {
        value: '#1a1b1b',
      },
    },
  },
  link: {
    primary: {
      _dark: {
        value: '{colors.white}',
      },
    },
  },
  stats: {
    bg: {
      _dark: {
        value: '{colors.whiteAlpha.300}',
      },
    },
  },
};

export const FLUENT_SEMANTIC_TOKENS = {
  colors: {
    selected: {
      option: {
        text: {
          value: {
            _light: '{colors.theme.selected.option.bg._light}',
            _dark: '{colors.theme.selected.option.bg._dark}',
          },
        },
      },
    },
    border: {
      divider: {
        value: {
          _dark: '{colors.grey.30}',
        },
      },
    },
    button: {
      dropdown: {
        border: {
          DEFAULT: {
            value: {
              _light: '{colors.gray.200}',
              _dark: '{colors.grey.30}',
            },
          },
        },
      },
      header: {
        border: {
          DEFAULT: {
            value: {
              _light: '{colors.gray.300}',
              _dark: '{colors.grey.30}',
            },
          },
        },
      },
    },
    link: {
      subtle: {
        DEFAULT: {
          value: {
            _dark: '{colors.white}',
          },
        },
        hover: {
          value: {
            _dark: '{colors.white}',
          },
        },
      },
      navigation: {
        bg: {
          group: {
            value: {
              _dark: 'transparent',
            },
          },
        },
      },
    },
    tooltip: {
      DEFAULT: {
        bg: {
          value: '#1a1a1a',
        },
      },
    },
    popover: {
      DEFAULT: {
        bg: {
          value: {
            _dark: '#1a1a1a',
          },
        },
      },
    },
    progressCircle: {
      trackColor: {
        DEFAULT: {
          value: {
            _light: '{colors.gray.100}',
            _dark: '{colors.whiteAlpha.100}',
          },
        },
      },
    },
    tabs: {
      secondary: {
        border: {
          DEFAULT: {
            value: {
              _dark: '{colors.grey.30}',
            },
          },
        },
      },
    },
    input: {
      fg: {
        DEFAULT: {
          value: {
            _light: '{colors.grey.10}',
          },
        },
      },
      bg: {
        readOnly: {
          value: {
            _dark: '{colors.grey.10}',
          },
        },
      },
      border: {
        DEFAULT: {
          value: {
            _dark: '{colors.grey.30}',
          },
        },
        hover: {
          value: {
            _dark: '{colors.grey.50}',
          },
        },
        filled: {
          value: {
            _dark: '{colors.grey.30}',
          },
        },
        readOnly: {
          value: {
            _dark: '{colors.grey.20}',
          },
        },
      },
      placeholder: {
        DEFAULT: {
          value: {
            _dark: '{colors.grey.50}',
          },
        },
      },
    },
    dialog: {
      bg: {
        DEFAULT: {
          value: {
            _dark: '#1a1a1a',
          },
        },
      },
    },
    drawer: {
      bg: {
        DEFAULT: {
          value: {
            _dark: '#1a1a1a',
          },
        },
      },
    },
    badge: {
      gray: {
        bg: {
          value: {
            _dark: 'rgba(255, 255, 255, 0.10)',
          },
        },
        fg: {
          value: {
            _dark: '{colors.white}',
          },
        },
      },
      green: {
        bg: {
          value: {
            _dark: 'rgba(6, 68, 1, 1)',
          },
        },
        fg: {
          value: {
            _dark: 'rgba(50, 254, 107, 1)',
          },
        },
      },
      red: {
        bg: {
          value: {
            _dark: 'rgba(139, 1, 66, 1)',
          },
        },
        fg: {
          value: {
            _dark: 'rgba(255, 143, 218, 1)',
          },
        },
      },
    },
  },
};
