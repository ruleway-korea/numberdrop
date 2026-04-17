declare module 'react-test-renderer' {
  import type { ReactElement } from 'react';

  export type ReactTestInstance = {
    children: Array<string | ReactTestInstance | null | undefined>;
    findAll(predicate: (node: ReactTestInstance) => boolean): ReactTestInstance[];
  };

  export type ReactTestRenderer = {
    root: ReactTestInstance;
    unmount(): void;
  };

  export const act: <T>(callback: () => T) => T;

  const TestRenderer: {
    create(element: ReactElement): ReactTestRenderer;
  };

  export default TestRenderer;
}
