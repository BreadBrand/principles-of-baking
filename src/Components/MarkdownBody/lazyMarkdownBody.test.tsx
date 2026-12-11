import { render, screen } from '@testing-library/react';
import LazyMarkdownBody from './lazyMarkdownBody';

describe('LazyMarkdownBody', () => {
  it('renders the Markdown once the renderer has loaded', async () => {
    render(<LazyMarkdownBody source="# Loaded heading" />);

    expect(await screen.findByRole('heading', { name: 'Loaded heading' })).toBeInTheDocument();
  });
});
