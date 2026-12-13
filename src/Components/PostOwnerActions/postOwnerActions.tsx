import { FormattedMessage, useIntl } from 'react-intl';
import { Link } from 'react-router';
import { useToastContext } from '../../Context/ToastContext';
import useDeletePost from '../../Hooks/useDeletePost';
import { clearStoredDraft } from '../../Utility/postDraftStorage';
import ConfirmDeleteButton from '../ConfirmDeleteButton/confirmDeleteButton';
import './postOwnerActions.css';

type PostOwnerActionsProps = {
  id: string;
  onDeleted: () => void;
};

const PostOwnerActions = ({ id, onDeleted }: PostOwnerActionsProps) => {
  const intl = useIntl();
  const { addToast } = useToastContext();
  const { deletePost, loading } = useDeletePost();

  const handleDelete = async () => {
    const result = await deletePost(id);
    if (!result.ok) {
      addToast(result.error, 'error');
      return;
    }
    clearStoredDraft(id);
    addToast(intl.formatMessage({ id: 'editor.toast.deleted', defaultMessage: 'Post deleted' }), 'success');
    onDeleted();
  };

  return (
    <div className="postOwnerActions">
      <Link to={`/blog/${id}/edit`} className="postOwnerActionsEdit">
        <FormattedMessage id="blog.owner.edit" defaultMessage="Edit" />
      </Link>
      <ConfirmDeleteButton disabled={loading} onConfirm={handleDelete} />
    </div>
  );
};

export default PostOwnerActions;
