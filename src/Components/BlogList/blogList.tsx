import { Link, useSearchParams } from 'react-router';
import { FormattedMessage } from 'react-intl';
import useFetchPosts from '../../Hooks/useFetchPosts';
import { type PostCategory } from '../../types/post';
import { filterPostsByCategory, parseCategoryFilter } from '../../Utility/postCategory';
import CategoryChips from '../CategoryChips/categoryChips';
import PostMeta from '../PostMeta/postMeta';
import './blogList.css';

const BlogList = () => {
  const { posts, loading, error } = useFetchPosts();
  const [searchParams, setSearchParams] = useSearchParams();
  const category = parseCategoryFilter(searchParams.get('category'));
  const visiblePosts = filterPostsByCategory(posts, category);

  const selectCategory = (next: PostCategory | null) => {
    setSearchParams(next === null ? {} : { category: next });
  };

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
      {!error && posts.length > 0 && <CategoryChips selected={category} onSelect={selectCategory} />}
      {posts.length > 0 && visiblePosts.length === 0 && (
        <p className="blogListStatus">
          <FormattedMessage id="blog.filter.empty" defaultMessage="No posts in this category yet." />
        </p>
      )}
      {visiblePosts.length > 0 && (
        <ul className="blogListItems">
          {visiblePosts.map((post) => (
            <li key={post.id} className="blogListItem">
              <h2 className="blogListItemTitle">
                <Link to={`/blog/${post.slug}`}>{post.title}</Link>
              </h2>
              <PostMeta publishedAt={post.publishedAt} category={post.category} tags={post.tags} />
              <p className="blogListItemSummary">{post.summary}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default BlogList;
