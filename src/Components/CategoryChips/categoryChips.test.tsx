import { fireEvent, screen } from '@testing-library/react';
import { renderWithIntl as render } from '../../test/renderWithIntl';
import CategoryChips from './categoryChips';

describe('CategoryChips', () => {
  it('shows All, Bread and Tech in a labelled group', () => {
    render(<CategoryChips selected={null} onSelect={() => undefined} />);

    expect(screen.getByRole('group', { name: 'Filter posts by category' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'All' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Bread' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Tech' })).toBeInTheDocument();
  });

  it('marks the selected chip as pressed', () => {
    render(<CategoryChips selected="tech" onSelect={() => undefined} />);

    expect(screen.getByRole('button', { name: 'Tech' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('button', { name: 'Bread' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('marks All as pressed when nothing is selected', () => {
    render(<CategoryChips selected={null} onSelect={() => undefined} />);

    expect(screen.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('reports the chosen category, and null for All', () => {
    const onSelect = vi.fn();
    render(<CategoryChips selected="bread" onSelect={onSelect} />);

    fireEvent.click(screen.getByRole('button', { name: 'Tech' }));
    fireEvent.click(screen.getByRole('button', { name: 'All' }));

    expect(onSelect).toHaveBeenNthCalledWith(1, 'tech');
    expect(onSelect).toHaveBeenNthCalledWith(2, null);
  });
});
