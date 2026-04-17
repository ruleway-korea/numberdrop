import type { ReactElement } from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import type { ReactTestInstance, ReactTestRenderer } from 'react-test-renderer';

type RenderResult = {
  root: ReactTestInstance;
  unmount: () => void;
};

let currentRoot: ReactTestInstance | null = null;

const getTextContent = (node: ReactTestInstance): string => {
  return node.children
    .map((child: string | ReactTestInstance | null | undefined) => {
      if (typeof child === 'string') {
        return child;
      }

      if (typeof child === 'object' && child !== null && 'children' in child) {
        return getTextContent(child as ReactTestInstance);
      }

      return '';
    })
    .join('');
};

export const render = (ui: ReactElement): RenderResult => {
  let renderer: ReactTestRenderer;

  act(() => {
    renderer = TestRenderer.create(ui);
  });

  currentRoot = renderer!.root;

  return {
    root: renderer!.root,
    unmount: () => renderer!.unmount(),
  };
};

export const screen = {
  getByText(text: string) {
    if (!currentRoot) {
      throw new Error('No rendered tree is available');
    }

    const match = currentRoot.findAll((node: ReactTestInstance) => getTextContent(node) === text)[0];

    if (!match) {
      throw new Error(`Unable to find text: ${text}`);
    }

    return match;
  },
};
