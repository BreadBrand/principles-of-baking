import { FormattedMessage } from 'react-intl';
import { Link } from 'react-router';
import useFetchDrafts from '../../Hooks/useFetchDrafts';
import PostMeta from '../PostMeta/postMeta';
import PostOwnerActions from '../PostOwnerActions/postOwnerActions';
import './ownerDrafts.css';

type OwnerDraftsProps = {
  onChanged: () => void;
};

const OwnerDrafts = ({ onChanged }: OwnerDraftsProps) => {
  const { drafts, loading, error, reload } = useFetchDrafts();

  if (loading || error || drafts.length === 0) return null;

  const handleDeleted = () => {
    reload();
    onChanged();
  };

  return (
    <section className="ownerDrafts">
      <h2 className="ownerDraftsHeading">
        <FormattedMessage id="blog.owner.drafts" defaultMessage="Drafts" />
      </h2>
      <ul className="ownerDraftsItems">
        {drafts.map((draft) => (
          <li key={draft.id} className="ownerDraftsItem">
            <h3 className="ownerDraftsTitle">
              <Link to={`/blog/${draft.id}/edit`}>{draft.title}</Link>
            </h3>
            <PostMeta publishedAt={null} category={draft.category} tags={draft.tags} />
            <PostOwnerActions id={draft.id} onDeleted={handleDeleted} />
          </li>
        ))}
      </ul>
    </section>
  );
};

export default OwnerDrafts;
