import { screen } from '@testing-library/react';
import { renderWithIntl as render } from '../../test/renderWithIntl';
import { type PostCategory } from '../../types/post';
import PostMeta from './postMeta';

const renderMeta = (category: string) =>
  render(
    <PostMeta publishedAt={null} category={category as PostCategory} tags={[]} />,
  );

describe('PostMeta', () => {
  it('shows the label of a known category', () => {
    const { container } = renderMeta('bread');

    expect(container.querySelector('.postMetaCategory')).toHaveTextContent('Bread');
  });

  it.each(['toString', ''])('renders no category for %j and does not throw', (category) => {
    const { container } = renderMeta(category);

    expect(container.querySelector('.postMetaCategory')).toBeNull();
    expect(screen.queryByText(/./)).not.toBeInTheDocument();
  });
});
