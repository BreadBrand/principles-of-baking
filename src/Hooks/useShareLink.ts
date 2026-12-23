import { useCallback, useEffect, useRef, useState } from "react";
import { canUseWebShare, shareOrCopyLink, ShareData, ShareOutcome } from "../Utility/shareLink";

export type ShareLinkStatus = "idle" | "copied" | "failed";

const COPIED_RESET_MS = 2000;

const useShareLink = (data: ShareData) => {
  const [status, setStatus] = useState<ShareLinkStatus>("idle");
  const [loading, setLoading] = useState(false);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // The button stays enabled (to keep focus), so ignore taps while one runs:
  // a second navigator.share call while the sheet is open rejects anyway.
  const inFlight = useRef(false);

  const canShare = typeof navigator !== "undefined" && canUseWebShare(navigator, data);

  useEffect(() => () => {
    if (resetTimer.current) clearTimeout(resetTimer.current);
  }, []);

  const share = useCallback(async (): Promise<ShareOutcome> => {
    if (inFlight.current) return "cancelled";
    inFlight.current = true;
    if (resetTimer.current) clearTimeout(resetTimer.current);
    setLoading(true);
    try {
      const outcome = await shareOrCopyLink(data);
      if (outcome === "copied") {
        setStatus("copied");
        resetTimer.current = setTimeout(() => setStatus("idle"), COPIED_RESET_MS);
      } else {
        setStatus(outcome === "failed" ? "failed" : "idle");
      }
      return outcome;
    } finally {
      inFlight.current = false;
      setLoading(false);
    }
  }, [data]);

  return { status, canShare, loading, share };
};

export default useShareLink;
