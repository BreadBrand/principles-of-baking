import { lazy, Suspense } from 'react';

const MarkdownBody = lazy(() => import('./markdownBody'));

type LazyMarkdownBodyProps = {
  source: string;
};

const LazyMarkdownBody = ({ source }: LazyMarkdownBodyProps) => (
  <Suspense fallback={<div className="markdownBodyLoading" aria-hidden="true" />}>
    <MarkdownBody source={source} />
  </Suspense>
);

export default LazyMarkdownBody;
