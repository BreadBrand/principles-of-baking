import { act, renderHook } from "@testing-library/react";
import { useToast } from "./useToast";

describe("useToast", () => {
  it("gives each toast its own id", () => {
    const { result } = renderHook(() => useToast());
    act(() => {
      result.current.addToast("Link copied");
      result.current.addToast("Link copied");
    });

    const [first, second] = result.current.toasts;
    expect(first.id).not.toBe(second.id);
  });

  it("removes a toast by id and keeps the others' ids", () => {
    const { result } = renderHook(() => useToast());
    act(() => {
      result.current.addToast("one");
      result.current.addToast("two");
    });
    const [first, second] = result.current.toasts;

    act(() => result.current.removeToast(first.id));

    expect(result.current.toasts).toEqual([second]);
  });

  it("keeps only the three newest toasts", () => {
    const { result } = renderHook(() => useToast());
    act(() => {
      ["a", "b", "c", "d"].forEach(message => result.current.addToast(message));
    });

    expect(result.current.toasts.map(t => t.message)).toEqual(["b", "c", "d"]);
  });
});
