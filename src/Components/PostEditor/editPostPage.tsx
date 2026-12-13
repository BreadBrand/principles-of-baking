import { FormattedMessage } from 'react-intl';
import { useParams } from 'react-router';
import useEditablePost from '../../Hooks/useEditablePost';
import NotFound from '../NotFound/notFound';
import PostEditor from './postEditor';

const EditPostPage = () => {
  const { id = '' } = useParams();
  const { post, loading, notFound, error } = useEditablePost(id);

  if (notFound) return <NotFound />;

  return (
    <>
      {loading && (
        <p role="status">
          <FormattedMessage id="blog.loading" defaultMessage="Loading…" />
        </p>
      )}
      {error && (
        <p role="alert">
          <FormattedMessage id="blog.error" defaultMessage="The posts couldn't be loaded. Please try again later." />
        </p>
      )}
      {post && <PostEditor key={post.id} post={post} />}
    </>
  );
};

export default EditPostPage;
