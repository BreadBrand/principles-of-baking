import { type Post, type PostInput } from '../types/post';
import { authorizedRequest } from '../Utility/postApi';
import usePostAction from './usePostAction';

const useUpdatePost = () => {
  const { execute, loading, error } = usePostAction(async (id: string, input: PostInput): Promise<Post> => {
    const resp = await authorizedRequest('PUT', `api/posts/${encodeURIComponent(id)}`, input);
    return resp.json();
  });

  return { updatePost: execute, loading, error };
};

export default useUpdatePost;
