import type { ComponentPropsWithoutRef } from 'react';
import ReactMarkdown from 'react-markdown';
import rehypeHighlight from 'rehype-highlight';
import 'highlight.js/styles/github-dark.css';
import './markdownBody.css';

type MarkdownBodyProps = {
  source: string;
};

const ExternalLink = ({ href, children }: ComponentPropsWithoutRef<'a'>) => (
  <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>
);

const FocusablePre = ({ children }: ComponentPropsWithoutRef<'pre'>) => (
  <pre tabIndex={0}>{children}</pre>
);

const MarkdownBody = ({ source }: MarkdownBodyProps) => (
  <div className="markdownBody">
    <ReactMarkdown
      rehypePlugins={[[rehypeHighlight, { detect: false }]]}
      components={{ a: ExternalLink, pre: FocusablePre }}
    >
      {source}
    </ReactMarkdown>
  </div>
);

export default MarkdownBody;
