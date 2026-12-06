import './landing.css';
import { Link } from 'react-router';
import { FormattedMessage } from 'react-intl';
import Button from '../Button/button';
import { useInstallPromptContext } from '../../Context/InstallPromptContext';

const Landing = () => {
  const { canInstall, promptInstall } = useInstallPromptContext();

  return (
    <div className="landingContainer">
      <div className="hero">
      <img
        className="heroImage"
        src="/images/hero-1280.webp"
        srcSet="/images/hero-640.webp 640w, /images/hero-800.webp 800w, /images/hero-960.webp 960w, /images/hero-1280.webp 1280w, /images/hero-1920.webp 1920w"
        sizes="100vw"
        width={1280}
        height={1673}
        alt=""
        fetchPriority="high"
        decoding="async"
      />
      <div className="heroText">
        <h1><FormattedMessage id="landing.heroTitle" defaultMessage="Learn to make your own bread" /></h1>
        <h2><FormattedMessage id="landing.heroSubtitle" defaultMessage="Making your own bread isn't as complicated as you might think." /></h2>
        <Link to="/tab" className="heroCta">
          <FormattedMessage id="landing.cta" defaultMessage="Try the recipe scaler" />
        </Link>
      </div>
      <div className="glass noticeContainer">
        <div className='noticeText'>
          <FormattedMessage id="landing.noticePreferments" defaultMessage="Learn about different preferments" />
        </div>
        <div className='noticeText'>
          <FormattedMessage id="landing.noticeHydration" defaultMessage="Discover how to make high hydration dough" />
        </div>
        <div className='noticeText'>
          <FormattedMessage id="landing.noticeElevation" defaultMessage="Find out how elevation can affect bake times and temperature requirements" />
        </div>
      </div>
      </div>
      <div className="underViewContainer">
        <h2><FormattedMessage id="landing.welcomeTitle" defaultMessage="Welcome to the Bread Machine" /></h2>
        <p><FormattedMessage id="landing.welcomeText" defaultMessage="An app to help you scale your bread recipes and help you experiment!" /></p>
        {canInstall && (
          <Button className="landingInstallButton" onClick={promptInstall}>
            <FormattedMessage id="landing.install" defaultMessage="Install App" />
          </Button>
        )}
      </div>
    </div>
  )
}

export default Landing;
