import { Link } from 'react-router';
import { FormattedMessage } from 'react-intl';
import useFetchPosts from '../../Hooks/useFetchPosts';
import PostMeta from '../PostMeta/postMeta';
import './blogList.css';

const BlogList = () => {
  const { posts, loading, error } = useFetchPosts();

  return (
    <div className="blogListContainer">
      <h1 className="blogListHeading">
        <FormattedMessage id="blog.title" defaultMessage="Blog" />
      </h1>
      {loading && (
        <p role="status" className="blogListStatus">
          <FormattedMessage id="blog.loading" defaultMessage="Loading…" />
        </p>
      )}
      {error && (
        <p role="alert" className="blogListStatus">
          <FormattedMessage id="blog.error" defaultMessage="The posts couldn't be loaded. Please try again later." />
        </p>
      )}
      {!loading && !error && posts.length === 0 && (
        <p className="blogListStatus">
          <FormattedMessage id="blog.empty" defaultMessage="No posts yet. Check back soon." />
        </p>
      )}
      {posts.length > 0 && (
        <ul className="blogListItems">
          {posts.map((post) => (
            <li key={post.id} className="blogListItem">
              <h2 className="blogListItemTitle">
                <Link to={`/blog/${post.slug}`}>{post.title}</Link>
              </h2>
              <PostMeta publishedAt={post.publishedAt} tags={post.tags} />
              <p className="blogListItemSummary">{post.summary}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default BlogList;
