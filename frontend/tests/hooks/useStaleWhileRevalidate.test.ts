import { act, renderHook, waitFor } from "@testing-library/react";
import { useStaleWhileRevalidate } from "@/hooks/useStaleWhileRevalidate";

interface Deferred<T> {
  promise: Promise<T>;
  resolve: (value: T) => void;
}

function deferred<T>(): Deferred<T> {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((r) => {
    resolve = r;
  });
  return { promise, resolve };
}

describe("useStaleWhileRevalidate", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("ignores a stale response that arrives after a newer revalidate", async () => {
    const mountFetch = deferred<string>();
    const olderFetch = deferred<string>();
    const newerFetch = deferred<string>();
    const responses = [mountFetch, olderFetch, newerFetch];
    let call = 0;
    const fetcher = jest.fn(() => responses[call++].promise);

    const { result } = renderHook(() =>
      useStaleWhileRevalidate<string>({ key: "test_key", fetcher })
    );

    let olderResult: Promise<string | null> = Promise.resolve(null);
    let newerResult: Promise<string | null> = Promise.resolve(null);
    act(() => {
      olderResult = result.current.revalidate();
      newerResult = result.current.revalidate();
    });

    // The newer request finishes first, then the older one returns stale data.
    await act(async () => {
      newerFetch.resolve("after-add");
      await newerResult;
    });
    await act(async () => {
      olderFetch.resolve("before-add");
      mountFetch.resolve("initial");
      await olderResult;
    });

    expect(await newerResult).toBe("after-add");
    expect(await olderResult).toBeNull();
    await waitFor(() => expect(result.current.data).toBe("after-add"));
    expect(result.current.isValidating).toBe(false);
  });

  it("returns the fresh data from revalidate", async () => {
    const fetcher = jest.fn(() => Promise.resolve("fresh"));

    const { result } = renderHook(() =>
      useStaleWhileRevalidate<string>({ key: "fresh_key", fetcher })
    );

    let fresh: string | null = null;
    await act(async () => {
      fresh = await result.current.revalidate();
    });

    expect(fresh).toBe("fresh");
    expect(result.current.data).toBe("fresh");
  });
});
