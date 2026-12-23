import { buildRecipeShareUrl, canUseWebShare, copyText, shareOrCopyLink, ShareEnv } from "./shareLink";

const data = { url: "https://bread-machine.dev/tab/recipes/abc", title: "Ciabatta" };

// makeEnv replaces document.execCommand; put the original back after each
// test so the stub does not leak into other tests in this worker.
const originalExecCommand = Object.getOwnPropertyDescriptor(document, "execCommand");

afterEach(() => {
  if (originalExecCommand) {
    Object.defineProperty(document, "execCommand", originalExecCommand);
  } else {
    delete (document as { execCommand?: unknown }).execCommand;
  }
});

function makeEnv(nav: ShareEnv["navigator"], execResult = true) {
  const execCommand = vi.fn(() => execResult);
  Object.defineProperty(document, "execCommand", { value: execCommand, configurable: true, writable: true });
  return { env: { navigator: nav, document }, execCommand };
}

describe("buildRecipeShareUrl", () => {
  it("joins the origin and the recipe path", () => {
    expect(buildRecipeShareUrl("https://bread-machine.dev", "abc")).toBe("https://bread-machine.dev/tab/recipes/abc");
  });

  it("does not double the slash when the origin ends with one", () => {
    expect(buildRecipeShareUrl("http://192.168.1.5:5173/", "abc")).toBe("http://192.168.1.5:5173/tab/recipes/abc");
  });
});

describe("canUseWebShare", () => {
  it("is false without navigator.share", () => {
    expect(canUseWebShare({}, data)).toBe(false);
  });

  it("is true with share and no canShare", () => {
    expect(canUseWebShare({ share: vi.fn() }, data)).toBe(true);
  });

  it("respects canShare", () => {
    expect(canUseWebShare({ share: vi.fn(), canShare: () => false }, data)).toBe(false);
  });
});

describe("shareOrCopyLink", () => {
  it("opens the share sheet when it is available", async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    const writeText = vi.fn();
    const { env } = makeEnv({ share, clipboard: { writeText } });

    await expect(shareOrCopyLink(data, env)).resolves.toBe("shared");
    expect(share).toHaveBeenCalledWith(data);
    expect(writeText).not.toHaveBeenCalled();
  });

  it("treats closing the share sheet as cancelled, without copying", async () => {
    const share = vi.fn().mockRejectedValue(new DOMException("closed", "AbortError"));
    const writeText = vi.fn();
    const { env } = makeEnv({ share, clipboard: { writeText } });

    await expect(shareOrCopyLink(data, env)).resolves.toBe("cancelled");
    expect(writeText).not.toHaveBeenCalled();
  });

  it("copies instead when sharing fails for another reason", async () => {
    const share = vi.fn().mockRejectedValue(new DOMException("nope", "NotAllowedError"));
    const writeText = vi.fn().mockResolvedValue(undefined);
    const { env } = makeEnv({ share, clipboard: { writeText } });

    await expect(shareOrCopyLink(data, env)).resolves.toBe("copied");
    expect(writeText).toHaveBeenCalledWith(data.url);
  });

  it("copies with the clipboard API when there is no share sheet", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    const { env, execCommand } = makeEnv({ clipboard: { writeText } });

    await expect(shareOrCopyLink(data, env)).resolves.toBe("copied");
    expect(execCommand).not.toHaveBeenCalled();
  });

  it("reports failed when every copy method fails", async () => {
    const writeText = vi.fn().mockRejectedValue(new Error("denied"));
    const { env } = makeEnv({ clipboard: { writeText } }, false);

    await expect(shareOrCopyLink(data, env)).resolves.toBe("failed");
  });
});

describe("copyText", () => {
  it("falls back to a selected text field on plain http (no clipboard API)", async () => {
    const { env, execCommand } = makeEnv({});

    await expect(copyText(data.url, env)).resolves.toBe(true);
    expect(execCommand).toHaveBeenCalledWith("copy");
    expect(document.querySelector("textarea")).toBeNull();
  });

  it("returns focus to the element that had it after the fallback copy", async () => {
    const button = document.createElement("button");
    document.body.appendChild(button);
    button.focus();
    const { env } = makeEnv({});

    await copyText(data.url, env);

    expect(document.activeElement).toBe(button);
    button.remove();
  });

  it("falls back when the clipboard API rejects", async () => {
    const writeText = vi.fn().mockRejectedValue(new Error("not focused"));
    const { env, execCommand } = makeEnv({ clipboard: { writeText } });

    await expect(copyText(data.url, env)).resolves.toBe(true);
    expect(execCommand).toHaveBeenCalledWith("copy");
  });
});
