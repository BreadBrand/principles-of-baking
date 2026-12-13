import { type Post, type PostInput } from '../types/post';
import { authorizedRequest } from '../Utility/postApi';
import usePostAction from './usePostAction';

const useCreatePost = () => {
  const { execute, loading, error } = usePostAction(async (input: PostInput): Promise<Post> => {
    const resp = await authorizedRequest('POST', 'api/posts', input);
    return resp.json();
  });

  return { createPost: execute, loading, error };
};

export default useCreatePost;
