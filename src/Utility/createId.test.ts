import { createId } from "./createId";

describe("createId", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("uses crypto.randomUUID when it exists", () => {
    vi.stubGlobal("crypto", { randomUUID: () => "uuid-from-crypto" });
    expect(createId()).toBe("uuid-from-crypto");
  });

  it("falls back when randomUUID is missing (insecure context)", () => {
    vi.stubGlobal("crypto", {});
    const a = createId();
    const b = createId();
    expect(a).toMatch(/^id-/);
    expect(a).not.toBe(b);
  });
});
