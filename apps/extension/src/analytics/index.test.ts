import { afterEach, describe, expect, it, vi, type Mock } from "vitest";

import { createAnalytics, type AnalyticsDeps } from ".";

const HOST = "https://eu.i.posthog.com";
const KEY = "phc_test_key";
const NOW = "2026-11-30T10:00:00.000Z";

function flush(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

function createStorage(initial: Record<string, unknown> = {}) {
  const data: Record<string, unknown> = { ...initial };
  return {
    get: vi.fn((key: string) => Promise.resolve({ [key]: data[key] })),
    set: vi.fn((items: Record<string, unknown>) => {
      Object.assign(data, items);
      return Promise.resolve();
    }),
  };
}

function setup(overrides: Partial<AnalyticsDeps> = {}) {
  const storage = createStorage();
  const fetchImpl = vi.fn<typeof fetch>(() => Promise.resolve(new Response(null, { status: 200 })));
  const randomId = vi.fn(() => "anon-1");
  const analytics = createAnalytics({
    key: KEY,
    host: HOST,
    storage,
    fetchImpl,
    version: "0.2.1",
    randomId,
    ...overrides,
  });
  return { analytics, storage, fetchImpl, randomId };
}

function bodyOf(fetchImpl: Mock<typeof fetch>, index: number): unknown {
  const body = fetchImpl.mock.calls[index]?.[1]?.body;
  if (typeof body !== "string") {
    throw new Error("expected a string body");
  }
  return JSON.parse(body);
}

afterEach(() => {
  vi.useRealTimers();
});

describe("createAnalytics", () => {
  it("sends nothing and touches no storage without a key", async () => {
    const { analytics, storage, fetchImpl, randomId } = setup({ key: null });
    analytics.track("thread_created", { count: 1 });
    await flush();
    expect(fetchImpl).not.toHaveBeenCalled();
    expect(storage.get).not.toHaveBeenCalled();
    expect(storage.set).not.toHaveBeenCalled();
    expect(randomId).not.toHaveBeenCalled();
  });

  it("creates the anonymous id once, persists it and reuses it", async () => {
    const { analytics, storage, fetchImpl, randomId } = setup();
    analytics.track("thread_created");
    analytics.track("comment_created");
    await flush();
    expect(randomId).toHaveBeenCalledOnce();
    expect(storage.set).toHaveBeenCalledExactlyOnceWith({ analyticsId: "anon-1" });
    expect(bodyOf(fetchImpl, 0)).toMatchObject({ distinct_id: "anon-1" });
    expect(bodyOf(fetchImpl, 1)).toMatchObject({ distinct_id: "anon-1" });

    const later = createAnalytics({
      key: KEY,
      host: HOST,
      storage,
      fetchImpl,
      version: "0.2.1",
      randomId,
    });
    later.track("signed_in");
    await flush();
    expect(randomId).toHaveBeenCalledOnce();
    expect(bodyOf(fetchImpl, 2)).toMatchObject({ distinct_id: "anon-1" });
  });

  it("posts the event with the exact capture body", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(NOW));
    const { analytics, fetchImpl } = setup();
    analytics.track("thread_created", { siteKind: "page", count: 2, anonymous: false });
    await flush();
    expect(fetchImpl).toHaveBeenCalledExactlyOnceWith(
      `${HOST}/capture/`,
      expect.objectContaining({
        method: "POST",
        headers: { "content-type": "application/json" },
      }),
    );
    expect(bodyOf(fetchImpl, 0)).toEqual({
      api_key: KEY,
      event: "thread_created",
      distinct_id: "anon-1",
      properties: {
        siteKind: "page",
        count: 2,
        anonymous: false,
        $lib: "sitenote-extension",
        extension_version: "0.2.1",
        $process_person_profile: false,
        $geoip_disable: true,
      },
      timestamp: NOW,
    });
  });

  it("retries the identity after a storage failure", async () => {
    const storage = createStorage();
    storage.get.mockImplementationOnce(() => Promise.reject(new Error("storage")));
    const { analytics, fetchImpl } = setup({ storage });
    analytics.track("signed_in");
    await flush();
    expect(fetchImpl).not.toHaveBeenCalled();
    analytics.track("signed_in");
    await flush();
    expect(fetchImpl).toHaveBeenCalledOnce();
    expect(bodyOf(fetchImpl, 0)).toMatchObject({ distinct_id: "anon-1" });
  });

  it("swallows fetch and storage failures", async () => {
    const failingFetch = setup({
      fetchImpl: vi.fn<typeof fetch>(() => Promise.reject(new Error("offline"))),
    });
    expect(() => {
      failingFetch.analytics.track("signed_in");
    }).not.toThrow();
    await flush();

    const failingStorage = setup({
      storage: {
        get: vi.fn(() => Promise.reject(new Error("storage"))),
        set: vi.fn(() => Promise.resolve()),
      },
    });
    expect(() => {
      failingStorage.analytics.track("signed_in");
    }).not.toThrow();
    await flush();
    expect(failingStorage.fetchImpl).not.toHaveBeenCalled();
  });
});
