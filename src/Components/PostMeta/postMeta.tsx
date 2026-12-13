import { FormattedDate } from 'react-intl';
import './postMeta.css';

type PostMetaProps = {
  publishedAt: string | null;
  tags: string[];
};

const PostMeta = ({ publishedAt, tags }: PostMetaProps) => (
  <div className="postMeta">
    {publishedAt && (
      <time dateTime={publishedAt}>
        <FormattedDate value={publishedAt} year="numeric" month="long" day="numeric" />
      </time>
    )}
    {tags.length > 0 && (
      <ul className="postMetaTags">
        {tags.map((tag) => (
          <li key={tag} className="postMetaTag">{tag}</li>
        ))}
      </ul>
    )}
  </div>
);

export default PostMeta;
