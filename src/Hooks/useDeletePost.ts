import { authorizedRequest } from '../Utility/postApi';
import usePostAction from './usePostAction';

const useDeletePost = () => {
  const { execute, loading, error } = usePostAction(async (id: string): Promise<null> => {
    await authorizedRequest('DELETE', `api/posts/${encodeURIComponent(id)}`);
    return null;
  });

  return { deletePost: execute, loading, error };
};

export default useDeletePost;
