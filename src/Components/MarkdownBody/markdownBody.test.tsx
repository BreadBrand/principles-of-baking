import { render, screen } from '@testing-library/react';
import MarkdownBody from './markdownBody';

describe('MarkdownBody', () => {
  it('renders headings, emphasis and lists', () => {
    render(<MarkdownBody source={'# Title\n\nSome **bold** text\n\n- one\n- two'} />);

    expect(screen.getByRole('heading', { level: 1, name: 'Title' })).toBeInTheDocument();
    expect(screen.getByText('bold').tagName).toBe('STRONG');
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
  });

  it('does not render raw HTML as elements', () => {
    const { container } = render(
      <MarkdownBody source={'<script>window.hacked = true</script>\n\n<img src=x onerror="window.hacked = true">'} />,
    );

    expect(container.querySelector('script')).toBeNull();
    expect(container.querySelector('img')).toBeNull();
  });

  it.each([
    ['javascript:', 'javascript:alert(1)'],
    ['data:', 'data:text/html,x'],
    ['vbscript:', 'vbscript:msgbox(1)'],
  ])('neutralises %s links', (scheme, url) => {
    render(<MarkdownBody source={`[click me](${url})`} />);

    const link = screen.getByText('click me').closest('a');
    expect(link).not.toBeNull();
    const href = link?.getAttribute('href') ?? '';
    expect(href.toLowerCase()).not.toContain(scheme);
  });

  it('opens links in a new tab without leaking the opener', () => {
    render(<MarkdownBody source="[docs](https://go.dev/doc)" />);

    const link = screen.getByRole('link', { name: 'docs' });
    expect(link).toHaveAttribute('href', 'https://go.dev/doc');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('highlights fenced code by its language', () => {
    const { container } = render(<MarkdownBody source={'```go\nfunc main() {}\n```'} />);

    const code = container.querySelector('pre code');
    expect(code).toHaveClass('hljs');
    expect(code).toHaveClass('language-go');
    expect(code?.querySelector('.hljs-keyword')).not.toBeNull();
  });

  it('keeps fenced code without a language readable and unhighlighted', () => {
    const { container } = render(<MarkdownBody source={'```\nplain text\n```'} />);

    expect(container.querySelector('pre code')?.textContent).toContain('plain text');
    expect(container.querySelector('pre code .hljs-keyword')).toBeNull();
  });

  it('makes code blocks keyboard-scrollable', () => {
    const { container } = render(<MarkdownBody source={'```go\nfunc main() {}\n```'} />);

    expect(container.querySelector('pre')).toHaveAttribute('tabindex', '0');
  });
});
