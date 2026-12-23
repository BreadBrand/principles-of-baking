import { useMemo } from "react";
import { useIntl } from "react-intl";
import useShareLink from "../../Hooks/useShareLink";
import { useToastContext } from "../../Context/ToastContext";
import { buildRecipeShareUrl } from "../../Utility/shareLink";
import "./shareLinkButton.css";

type ShareLinkButtonProps = {
  recipeId: string;
  title: string;
};

const ICON_PATHS = {
  share: "M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6",
  link: "M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1.5 1.5M14 11a5 5 0 0 0-7.07 0l-3 3a5 5 0 0 0 7.07 7.07l1.5-1.5",
  copied: "M5 12.5l4.5 4.5L19 7.5",
};

const ShareLinkButton = ({ recipeId, title }: ShareLinkButtonProps) => {
  const intl = useIntl();
  const url = buildRecipeShareUrl(window.location.origin, recipeId);
  const data = useMemo(() => ({ url, title }), [url, title]);
  const { status, canShare, loading, share } = useShareLink(data);
  const { addToast } = useToastContext();

  const copiedMessage = intl.formatMessage({ id: "shareLink.copied", defaultMessage: "Link copied" });
  const label = status === "copied"
    ? copiedMessage
    : canShare
      ? intl.formatMessage({ id: "shareLink.share", defaultMessage: "Share" })
      : intl.formatMessage({ id: "shareLink.copy", defaultMessage: "Copy link" });
  const icon = status === "copied" ? "copied" : canShare ? "share" : "link";

  // On phones the button is icon-only, so confirm each copy where it is easy to see.
  const handleClick = async () => {
    if (await share() === "copied") addToast(copiedMessage, "success");
  };

  return (
    <>
      <button
        type="button"
        className={`shareLinkButton${status === "copied" ? " copied" : ""}`}
        onClick={handleClick}
        // Not disabled: disabling the focused button would drop focus to <body>.
        aria-disabled={loading}
      >
        <svg className="shareLinkIcon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d={ICON_PATHS[icon]} />
        </svg>
        <span className="shareLinkLabel">{label}</span>
      </button>
      {status === "failed" && (
        <div className="shareLinkFallback">
          <p>{intl.formatMessage({
            id: "shareLink.failed",
            defaultMessage: "Couldn't copy automatically. Copy the link below:",
          })}</p>
          <input
            className="shareLinkFallbackInput"
            type="text"
            readOnly
            value={url}
            onFocus={e => e.currentTarget.select()}
            aria-label={intl.formatMessage({ id: "shareLink.urlLabel", defaultMessage: "Recipe link" })}
          />
        </div>
      )}
    </>
  );
};

export default ShareLinkButton;
