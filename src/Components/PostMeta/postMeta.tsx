import { FormattedDate, FormattedMessage } from 'react-intl';
import { type PostCategory } from '../../types/post';
import { categoryMessages } from '../CategoryChips/categoryMessages';
import './postMeta.css';

type PostMetaProps = {
  publishedAt: string | null;
  category: PostCategory;
  tags: string[];
};

const PostMeta = ({ publishedAt, category, tags }: PostMetaProps) => (
  <div className="postMeta">
    {publishedAt && (
      <time dateTime={publishedAt}>
        <FormattedDate value={publishedAt} year="numeric" month="long" day="numeric" />
      </time>
    )}
    {Object.prototype.hasOwnProperty.call(categoryMessages, category) && (
      <span className="postMetaCategory">
        <FormattedMessage {...categoryMessages[category]} />
      </span>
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
