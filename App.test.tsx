import { vi } from 'vitest';

vi.mock('react-native', async () => await import('./test/react-native'));
vi.mock('react-native-reanimated', () => ({
  __esModule: true,
  default: {
    call: () => {},
  },
}));

import { render, screen } from '@testing-library/react-native';
import App from './App';

describe('App', () => {
  it('renders the Number Drop title', () => {
    render(<App />);

    expect(screen.getByText('Number Drop')).toBeTruthy();
  });
});
