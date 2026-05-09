import { describe, expect, it } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';

import App from './App';

describe('App', () => {
  it('renders the Digitfall 4096 title', () => {
    render(<App />);

    expect(screen.getAllByText('Digitfall 4096').length).toBeGreaterThan(0);
    expect(screen.queryByText('Not on screen')).toBeNull();
  });
});
