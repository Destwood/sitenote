import type { StorageAreaLike } from "../session-storage";

export interface Analytics {
  track(event: string, props?: Readonly<Record<string, string | number | boolean>>): void;
}

export interface AnalyticsDeps {
  key: string | null;
  host: string;
  storage: Pick<StorageAreaLike, "get" | "set">;
  fetchImpl: typeof fetch;
  version: string;
  randomId: () => string;
}

const ID_KEY = "analyticsId";

export function createAnalytics(deps: AnalyticsDeps): Analytics {
  const { key, host, storage, fetchImpl, version, randomId } = deps;
  let identity: Promise<string> | null = null;

  async function readOrCreateIdentity(): Promise<string> {
    const stored = await storage.get(ID_KEY);
    const existing = stored[ID_KEY];
    if (typeof existing === "string" && existing !== "") {
      return existing;
    }
    const id = randomId();
    await storage.set({ [ID_KEY]: id });
    return id;
  }

  function resolveIdentity(): Promise<string> {
    identity ??= readOrCreateIdentity().catch((error: unknown) => {
      identity = null;
      throw error;
    });
    return identity;
  }

  return {
    track(event, props = {}) {
      if (key === null) {
        return;
      }
      resolveIdentity()
        .then((distinctId) =>
          fetchImpl(`${host}/capture/`, {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({
              api_key: key,
              event,
              distinct_id: distinctId,
              properties: {
                ...props,
                $lib: "sitenote-extension",
                extension_version: version,
                $process_person_profile: false,
                $geoip_disable: true,
              },
              timestamp: new Date().toISOString(),
            }),
          }),
        )
        .catch(() => undefined);
    },
  };
}
