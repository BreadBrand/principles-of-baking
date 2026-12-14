import { useEffect } from 'react';
import { Link } from 'react-router';
import { FormattedMessage, useIntl } from 'react-intl';
import usePageTitle from '../../Hooks/usePageTitle';
import Button from '../Button/button';
import './notFound.css';

const NotFound = () => {
  const intl = useIntl();
  usePageTitle(intl.formatMessage({ id: 'notFound.title', defaultMessage: "This page didn't rise" }));
  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex';
    document.head.appendChild(meta);
    return () => {
      meta.remove();
    };
  }, []);

  return (
    <div className="notFoundContainer">
      <h1><FormattedMessage id="notFound.title" defaultMessage="This page didn't rise" /></h1>
      <p><FormattedMessage id="notFound.text" defaultMessage="We couldn't find what you were looking for. The link may be mistyped or the page may have moved." /></p>
      <div className="notFoundLinks">
        <Button to="/">
          <FormattedMessage id="notFound.home" defaultMessage="Back to the home page" />
        </Button>
        <Link to="/tab" className="notFoundSecondary">
          <FormattedMessage id="notFound.recipes" defaultMessage="Browse recipes" />
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
