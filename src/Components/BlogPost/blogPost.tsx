import { Link, useParams } from 'react-router';
import { FormattedMessage } from 'react-intl';
import useFetchPost from '../../Hooks/useFetchPost';
import usePageTitle from '../../Hooks/usePageTitle';
import LazyMarkdownBody from '../MarkdownBody/lazyMarkdownBody';
import NotFound from '../NotFound/notFound';
import PostMeta from '../PostMeta/postMeta';
import './blogPost.css';

const BlogPost = () => {
  const { slug = '' } = useParams();
  const { post, loading, notFound, error } = useFetchPost(slug);
  usePageTitle(post?.title ?? null);

  if (notFound) return <NotFound />;

  return (
    <div className="blogPostContainer">
      <Link to="/blog" className="blogPostBack">
        <FormattedMessage id="blog.back" defaultMessage="All posts" />
      </Link>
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
      {post && (
        <article>
          <h1 className="blogPostTitle">{post.title}</h1>
          <PostMeta publishedAt={post.publishedAt} category={post.category} tags={post.tags} />
          <div className="blogPostBody">
            <LazyMarkdownBody source={post.body} />
          </div>
        </article>
      )}
    </div>
  );
};

export default BlogPost;
