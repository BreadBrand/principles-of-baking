import { useEffect, useRef, useState } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { useNavigate } from 'react-router';
import { useToastContext } from '../../Context/ToastContext';
import useCreatePost from '../../Hooks/useCreatePost';
import useDeletePost from '../../Hooks/useDeletePost';
import useDraftAutosave from '../../Hooks/useDraftAutosave';
import usePageTitle from '../../Hooks/usePageTitle';
import useUpdatePost from '../../Hooks/useUpdatePost';
import { type Post, type PostStatus } from '../../types/post';
import { POST_CATEGORIES } from '../../Utility/postCategory';
import { clearStoredDraft, readStoredDraft, shouldOfferRestore, writeStoredDraft, type StoredDraft } from '../../Utility/postDraftStorage';
import {
  canPublish,
  canSaveDraft,
  emptyFormValues,
  sameValues,
  toPostInput,
  valuesFromPost,
  type PostFormValues,
} from '../../Utility/postForm';
import { categoryMessages } from '../CategoryChips/categoryMessages';
import ConfirmDeleteButton from '../ConfirmDeleteButton/confirmDeleteButton';
import LazyMarkdownBody from '../MarkdownBody/lazyMarkdownBody';
import './postEditor.css';

type PostEditorProps = {
  post: Post | null;
};

type View = 'write' | 'preview';

const PostEditor = ({ post }: PostEditorProps) => {
  const intl = useIntl();
  const navigate = useNavigate();
  const { addToast } = useToastContext();
  const { createPost, loading: creating } = useCreatePost();
  const { updatePost, loading: updating } = useUpdatePost();
  const { deletePost, loading: deleting } = useDeletePost();

  const storageKey = post?.id ?? null;
  const [saved, setSaved] = useState<Post | null>(post);
  usePageTitle(
    saved
      ? intl.formatMessage({ id: 'editor.heading.edit', defaultMessage: 'Edit post' })
      : intl.formatMessage({ id: 'editor.heading.new', defaultMessage: 'New post' }),
  );
  const [baseline, setBaseline] = useState<PostFormValues>(() => (post ? valuesFromPost(post) : emptyFormValues));
  const [values, setValues] = useState<PostFormValues>(baseline);
  const [view, setView] = useState<View>('write');
  const [restoreOffer, setRestoreOffer] = useState<StoredDraft | null>(() => {
    const stored = readStoredDraft(storageKey);
    return shouldOfferRestore(stored, post?.updatedAt ?? null, baseline) ? stored : null;
  });

  const latestValues = useRef(values);
  useEffect(() => {
    latestValues.current = values;
  });

  const busy = creating || updating || deleting;
  const dirty = !sameValues(values, baseline);
  const isPublished = saved?.status === 'published';

  useDraftAutosave(storageKey, values, dirty && restoreOffer === null);

  useEffect(() => {
    if (!dirty) return undefined;
    const warnBeforeLeaving = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener('beforeunload', warnBeforeLeaving);
    return () => window.removeEventListener('beforeunload', warnBeforeLeaving);
  }, [dirty]);

  const setField = <Key extends keyof PostFormValues>(key: Key, value: PostFormValues[Key]) => {
    setValues((current) => ({ ...current, [key]: value }));
  };

  const persist = async (status: PostStatus) => {
    const submitted = values;
    const input = toPostInput(submitted, status);
    if (!input) return;

    const result = saved ? await updatePost(saved.id, input) : await createPost(input);
    if (!result.ok) {
      addToast(result.error, 'error');
      return;
    }

    const next = result.data;
    const unchangedSinceSubmit = sameValues(latestValues.current, submitted);
    if (saved === null || unchangedSinceSubmit) clearStoredDraft(storageKey);

    if (status === 'published' && !isPublished) {
      addToast(intl.formatMessage({ id: 'editor.toast.published', defaultMessage: 'Post published' }), 'success');
      navigate(`/blog/${next.slug}`);
      return;
    }

    if (status === 'draft' && !isPublished) {
      if (saved === null && !unchangedSinceSubmit) writeStoredDraft(next.id, latestValues.current);
      addToast(intl.formatMessage({ id: 'editor.toast.draftSaved', defaultMessage: 'Draft saved' }), 'success');
      navigate('/blog');
      return;
    }

    const nextValues = valuesFromPost(next);
    setSaved(next);
    setBaseline(nextValues);
    if (unchangedSinceSubmit) setValues(nextValues);

    const message =
      status === 'draft'
        ? intl.formatMessage({ id: 'editor.toast.unpublished', defaultMessage: 'Post unpublished' })
        : intl.formatMessage({ id: 'editor.toast.saved', defaultMessage: 'Changes saved' });
    addToast(message, 'success');
  };

  const handleDelete = async () => {
    if (!saved) return;
    const result = await deletePost(saved.id);
    if (!result.ok) {
      addToast(result.error, 'error');
      return;
    }
    clearStoredDraft(storageKey);
    addToast(intl.formatMessage({ id: 'editor.toast.deleted', defaultMessage: 'Post deleted' }), 'success');
    navigate('/blog');
  };

  const restore = () => {
    if (restoreOffer) setValues(restoreOffer.values);
    setRestoreOffer(null);
  };

  const discard = () => {
    clearStoredDraft(storageKey);
    setRestoreOffer(null);
  };

  return (
    <div className="postEditorContainer">
      <h1 className="postEditorHeading">
        {saved ? (
          <FormattedMessage id="editor.heading.edit" defaultMessage="Edit post" />
        ) : (
          <FormattedMessage id="editor.heading.new" defaultMessage="New post" />
        )}
      </h1>

      {restoreOffer && (
        <div role="status" className="postEditorRestore">
          <p>
            <FormattedMessage
              id="editor.restore.banner"
              defaultMessage="A newer unsaved copy of this post was found in this browser."
            />
          </p>
          <button type="button" className="postEditorButton" onClick={restore}>
            <FormattedMessage id="editor.restore.restore" defaultMessage="Restore it" />
          </button>
          <button type="button" className="postEditorButton" onClick={discard}>
            <FormattedMessage id="editor.restore.discard" defaultMessage="Discard it" />
          </button>
        </div>
      )}

      <div className="postEditorTabs" role="tablist">
        <button
          type="button"
          role="tab"
          className="postEditorTab"
          aria-selected={view === 'write'}
          onClick={() => setView('write')}
        >
          <FormattedMessage id="editor.tab.write" defaultMessage="Write" />
        </button>
        <button
          type="button"
          role="tab"
          className="postEditorTab"
          aria-selected={view === 'preview'}
          onClick={() => setView('preview')}
        >
          <FormattedMessage id="editor.tab.preview" defaultMessage="Preview" />
        </button>
      </div>

      <div className="postEditorColumns" data-view={view}>
        <form className="postEditorPane postEditorWritePane" onSubmit={(event) => event.preventDefault()}>
          <label className="postEditorField" htmlFor="postEditorTitle">
            <FormattedMessage id="editor.label.title" defaultMessage="Title" />
          </label>
          <input
            id="postEditorTitle"
            className="postEditorInput"
            type="text"
            maxLength={150}
            value={values.title}
            onChange={(event) => setField('title', event.target.value)}
          />

          <label className="postEditorField" htmlFor="postEditorSummary">
            <FormattedMessage id="editor.label.summary" defaultMessage="Summary" />
          </label>
          <textarea
            id="postEditorSummary"
            className="postEditorInput"
            rows={2}
            maxLength={300}
            value={values.summary}
            onChange={(event) => setField('summary', event.target.value)}
          />

          <label className="postEditorField" htmlFor="postEditorCategory">
            <FormattedMessage id="editor.label.category" defaultMessage="Category" />
          </label>
          <select
            id="postEditorCategory"
            className="postEditorInput"
            value={values.category}
            onChange={(event) => setField('category', event.target.value as PostFormValues['category'])}
          >
            <option value="">
              {intl.formatMessage({ id: 'editor.category.placeholder', defaultMessage: 'Choose a category' })}
            </option>
            {POST_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {intl.formatMessage(categoryMessages[category])}
              </option>
            ))}
          </select>

          <label className="postEditorField" htmlFor="postEditorTags">
            <FormattedMessage id="editor.label.tags" defaultMessage="Tags (comma separated, optional)" />
          </label>
          <input
            id="postEditorTags"
            className="postEditorInput"
            type="text"
            value={values.tagsText}
            onChange={(event) => setField('tagsText', event.target.value)}
          />

          <label className="postEditorField" htmlFor="postEditorBody">
            <FormattedMessage id="editor.label.body" defaultMessage="Post (Markdown)" />
          </label>
          <p id="postEditorBodyHint" className="postEditorHint">
            <FormattedMessage
              id="editor.hint.markdown"
              defaultMessage="Markdown: start a line with # and a space for a heading (## for a subheading). Use **bold**, *italic*, [text](url) for links and ``` fences for code."
            />
          </p>
          <textarea
            id="postEditorBody"
            aria-describedby="postEditorBodyHint"
            className="postEditorInput postEditorBody"
            rows={18}
            value={values.body}
            onChange={(event) => setField('body', event.target.value)}
          />
        </form>

        <section className="postEditorPane postEditorPreviewPane" aria-label={intl.formatMessage({ id: 'editor.tab.preview', defaultMessage: 'Preview' })}>
          {values.body.trim() === '' ? (
            <p className="postEditorPreviewEmpty">
              <FormattedMessage id="editor.preview.empty" defaultMessage="Nothing to preview yet." />
            </p>
          ) : (
            <LazyMarkdownBody source={values.body} />
          )}
        </section>
      </div>

      <div className="postEditorActions">
        {isPublished ? (
          <>
            <button
              type="button"
              className="postEditorButton postEditorButtonPrimary"
              disabled={busy || !canPublish(values)}
              onClick={() => persist('published')}
            >
              <FormattedMessage id="editor.action.saveChanges" defaultMessage="Save changes" />
            </button>
            <button
              type="button"
              className="postEditorButton"
              disabled={busy || !canSaveDraft(values)}
              onClick={() => persist('draft')}
            >
              <FormattedMessage id="editor.action.unpublish" defaultMessage="Unpublish" />
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              className="postEditorButton"
              disabled={busy || !canSaveDraft(values)}
              onClick={() => persist('draft')}
            >
              <FormattedMessage id="editor.action.saveDraft" defaultMessage="Save draft" />
            </button>
            <button
              type="button"
              className="postEditorButton postEditorButtonPrimary"
              disabled={busy || !canPublish(values)}
              onClick={() => persist('published')}
            >
              <FormattedMessage id="editor.action.publish" defaultMessage="Publish" />
            </button>
          </>
        )}
        {saved && <ConfirmDeleteButton disabled={busy} onConfirm={handleDelete} />}
      </div>
    </div>
  );
};

export default PostEditor;
