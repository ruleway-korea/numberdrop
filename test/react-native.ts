import React from 'react';

type Style = Record<string, unknown> | Array<Record<string, unknown> | null | undefined> | null | undefined;

const mergeStyles = (style: Style): Record<string, unknown> => {
  if (Array.isArray(style)) {
    return style.reduce<Record<string, unknown>>((acc, item) => {
      if (item && typeof item === 'object') {
        Object.assign(acc, item);
      }
      return acc;
    }, {});
  }

  if (style && typeof style === 'object') {
    return { ...style };
  }

  return {};
};

export const View = 'View';
export const Text = 'Text';
export const SafeAreaView = 'SafeAreaView';

export const StyleSheet = {
  create<T extends Record<string, unknown>>(styles: T) {
    return styles;
  },
  flatten(style: Style) {
    return mergeStyles(style);
  },
  compose(first: Style, second: Style) {
    return [first, second];
  },
};

export const Platform = {
  OS: 'ios',
  select<T>(values: { ios?: T; android?: T; default?: T }) {
    return values.ios ?? values.default ?? values.android;
  },
};

export const Fragment = React.Fragment;
