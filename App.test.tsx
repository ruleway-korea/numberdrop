import { describe, expect, it } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';

import App from './App';

describe('App', () => {
  it('renders the Number Drop title', () => {
    render(<App />);

    expect(screen.getByText('Number Drop')).toBeOnTheScreen();
    expect(screen.queryByText('Not on screen')).toBeNull();
  });
});
