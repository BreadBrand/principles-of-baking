import { CSSProperties } from 'react';
import { Link } from 'react-router';
import './button.css';

type BaseProps = {
  children: React.ReactNode;
  type?: "primary" | "secondary";
  style?: CSSProperties;
  className?: string;
}

// Either a real button (onClick/disabled) or a router link (to), never both:
// a link can't be disabled and navigation shouldn't be wired through onClick.
type ButtonProps = BaseProps & (
  | { to?: undefined; onClick?: () => void; disabled?: boolean }
  | { to: string; onClick?: never; disabled?: never }
)

const Button = ({
  children,
  onClick,
  type = "primary",
  disabled = false,
  style,
  className,
  to
}: ButtonProps) => {

  const buttonStyle = type === "primary" ? "primary" : "secondary";
  const classes = `${type === "primary" ? "secondary" : "primary"} bottom ${className}`;
  const face = (
    <span className={`${buttonStyle} top`}>
      {children}
    </span>
  );

  if (to !== undefined) {
    return (
      <Link className={classes} to={to} style={style}>
        {face}
      </Link>
    );
  }

  return (
    <button
      className={classes}
      onClick={onClick}
      disabled={disabled}
      style={style}
    >
      {face}
    </button>
  )
}

export default Button;
