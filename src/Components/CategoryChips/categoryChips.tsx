import { FormattedMessage, useIntl } from 'react-intl';
import { type PostCategory } from '../../types/post';
import { POST_CATEGORIES } from '../../Utility/postCategory';
import { categoryMessages } from './categoryMessages';
import './categoryChips.css';

type CategoryChipsProps = {
  selected: PostCategory | null;
  onSelect: (category: PostCategory | null) => void;
};

const CategoryChips = ({ selected, onSelect }: CategoryChipsProps) => {
  const intl = useIntl();

  return (
    <div
      role="group"
      aria-label={intl.formatMessage({ id: 'blog.filter.label', defaultMessage: 'Filter posts by category' })}
      className="categoryChips"
    >
      <button type="button" className="categoryChip" aria-pressed={selected === null} onClick={() => onSelect(null)}>
        <FormattedMessage id="blog.filter.all" defaultMessage="All" />
      </button>
      {POST_CATEGORIES.map((category) => (
        <button
          key={category}
          type="button"
          className="categoryChip"
          aria-pressed={selected === category}
          onClick={() => onSelect(category)}
        >
          <FormattedMessage {...categoryMessages[category]} />
        </button>
      ))}
    </div>
  );
};

export default CategoryChips;
