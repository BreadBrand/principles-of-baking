import { fireEvent, screen } from '@testing-library/react';
import { renderWithIntl as render } from '../../test/renderWithIntl';
import ConfirmDeleteButton from './confirmDeleteButton';

describe('ConfirmDeleteButton', () => {
  it('asks for confirmation before deleting', () => {
    const onConfirm = vi.fn();
    render(<ConfirmDeleteButton onConfirm={onConfirm} />);

    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));

    expect(onConfirm).not.toHaveBeenCalled();
    expect(screen.getByText('Delete this post permanently?')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Yes, delete' }));

    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('goes back to the Delete button when cancelled', () => {
    const onConfirm = vi.fn();
    render(<ConfirmDeleteButton onConfirm={onConfirm} />);

    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(onConfirm).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Delete' })).toBeInTheDocument();
  });

  it('cannot be started while disabled', () => {
    render(<ConfirmDeleteButton onConfirm={() => undefined} disabled />);

    expect(screen.getByRole('button', { name: 'Delete' })).toBeDisabled();
  });
});
