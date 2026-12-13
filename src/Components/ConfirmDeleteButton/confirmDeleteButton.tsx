import { useState } from 'react';
import { FormattedMessage } from 'react-intl';
import './confirmDeleteButton.css';

type ConfirmDeleteButtonProps = {
  onConfirm: () => void;
  disabled?: boolean;
};

const ConfirmDeleteButton = ({ onConfirm, disabled = false }: ConfirmDeleteButtonProps) => {
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <button type="button" className="confirmDeleteButton" disabled={disabled} onClick={() => setConfirming(true)}>
        <FormattedMessage id="editor.action.delete" defaultMessage="Delete" />
      </button>
    );
  }

  return (
    <span className="confirmDeleteGroup">
      <span className="confirmDeleteQuestion">
        <FormattedMessage id="editor.delete.confirm" defaultMessage="Delete this post permanently?" />
      </span>
      <button
        type="button"
        className="confirmDeleteButton confirmDeleteButtonDanger"
        disabled={disabled}
        onClick={() => {
          setConfirming(false);
          onConfirm();
        }}
      >
        <FormattedMessage id="editor.delete.yes" defaultMessage="Yes, delete" />
      </button>
      <button type="button" className="confirmDeleteButton" onClick={() => setConfirming(false)}>
        <FormattedMessage id="editor.delete.cancel" defaultMessage="Cancel" />
      </button>
    </span>
  );
};

export default ConfirmDeleteButton;
