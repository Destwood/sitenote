import { describe, expect, it } from "vitest";

import {
  E2E_HOST_PERMISSIONS,
  E2E_WEB_MATCHES,
  TOGGLE_COMMENT_MODE_COMMAND,
  TOGGLE_COMMENT_MODE_SHORTCUT,
  createManifest,
  webMatchOf,
} from ".";

const WEB_URL = "https://app.sitenote.test";

describe("createManifest", () => {
  it.each([false, true])("omits only the key from store builds when e2e is %s", (e2e) => {
    for (const webUrl of [WEB_URL, undefined, "not a url"]) {
      for (const extensionVersion of [undefined, "0.1.1", "1", "1.2.3.4", "invalid"]) {
        const options = { e2e, webUrl, extensionVersion };
        const developmentManifest = createManifest({ ...options, storeBuild: false });
        const storeManifest = createManifest({ ...options, storeBuild: true });
        const expectedManifest = { ...developmentManifest };
        delete expectedManifest.key;

        expect(Object.hasOwn(storeManifest, "key")).toBe(false);
        expect(storeManifest).toEqual(expectedManifest);
        expect(developmentManifest.key).toMatch(/^MIIB/);
      }
    }
  });

  it("asks for no host access at install time in the production build", () => {
    const manifest = createManifest({
      storeBuild: false,
      e2e: false,
      webUrl: WEB_URL,
      extensionVersion: undefined,
    });

    expect(manifest.host_permissions).toBeUndefined();
    expect(manifest.content_scripts).toBeUndefined();
    expect(manifest.optional_host_permissions).toEqual(["http://*/*", "https://*/*"]);
  });

  it("never lists the local test hosts in the production build", () => {
    const serialized = JSON.stringify(
      createManifest({
        storeBuild: false,
        e2e: false,
        webUrl: WEB_URL,
        extensionVersion: undefined,
      }),
    );

    expect(serialized).not.toContain("127.0.0.1");
    expect(serialized).not.toContain("localhost");
    expect(serialized).not.toContain("example.com");
    expect(serialized).not.toContain("<all_urls>");
  });

  it("adds the fixture hosts, example.com and the capture permission as host permissions in the e2e build", () => {
    const manifest = createManifest({
      storeBuild: false,
      e2e: true,
      webUrl: WEB_URL,
      extensionVersion: undefined,
    });

    expect(manifest.host_permissions).toEqual([
      "http://127.0.0.1/*",
      "http://localhost/*",
      "https://example.com/*",
      "<all_urls>",
    ]);
    expect(manifest.host_permissions).toEqual([...E2E_HOST_PERMISSIONS]);
    expect(manifest.optional_host_permissions).toEqual(["http://*/*", "https://*/*"]);
  });

  it("connects the production build to the configured web origin only", () => {
    const manifest = createManifest({
      storeBuild: false,
      e2e: false,
      webUrl: "https://app.sitenote.test/some/path?x=1",
      extensionVersion: undefined,
    });

    expect(manifest.externally_connectable).toEqual({ matches: ["https://app.sitenote.test/*"] });
  });

  it("connects the e2e build to the local web app on both loopback names", () => {
    const manifest = createManifest({
      storeBuild: false,
      e2e: true,
      webUrl: undefined,
      extensionVersion: undefined,
    });

    expect(manifest.externally_connectable).toEqual({
      matches: ["http://localhost:3000/*", "http://127.0.0.1:3000/*"],
    });
    expect(manifest.externally_connectable).toEqual({ matches: [...E2E_WEB_MATCHES] });
  });

  it.each([undefined, "", "not a url", "ftp://app.sitenote.test", "javascript:alert(1)"])(
    "leaves externally_connectable out of the production manifest for the web URL %s",
    (webUrl) => {
      expect(
        createManifest({ storeBuild: false, e2e: false, webUrl, extensionVersion: undefined })
          .externally_connectable,
      ).toBeUndefined();
      expect(webMatchOf(webUrl)).toBeNull();
    },
  );

  it.each([false, true])("uses the same API permissions and key when e2e is %s", (e2e) => {
    const manifest = createManifest({
      storeBuild: false,
      e2e,
      webUrl: WEB_URL,
      extensionVersion: undefined,
    });

    expect(manifest.permissions).toEqual([
      "storage",
      "identity",
      "alarms",
      "scripting",
      "activeTab",
      "contextMenus",
      "tabCapture",
      "offscreen",
    ]);
    expect(manifest.minimum_chrome_version).toBe("116");
    expect(manifest.key).toMatch(/^MIIB/);
  });

  it.each([false, true])("declares the comment mode shortcut when e2e is %s", (e2e) => {
    expect(
      createManifest({ storeBuild: false, e2e, webUrl: WEB_URL, extensionVersion: undefined })
        .commands,
    ).toEqual({
      [TOGGLE_COMMENT_MODE_COMMAND]: {
        suggested_key: { default: TOGGLE_COMMENT_MODE_SHORTCUT },
        description: "Toggle comment mode",
      },
    });
  });

  it.each(["0.1.1", "0.1.1234", "1", "1.2.3.4"])(
    "sets the version %s in the manifest",
    (version) => {
      expect(
        createManifest({
          storeBuild: false,
          e2e: false,
          webUrl: WEB_URL,
          extensionVersion: version,
        }).version,
      ).toBe(version);
    },
  );

  it.each([undefined, "", "0.1.", "v0.1.1", "0.1.1-beta", "1.2.3.4.5", "0.1.1 "])(
    "leaves the version out for %j",
    (extensionVersion) => {
      expect(
        createManifest({ storeBuild: false, e2e: false, webUrl: WEB_URL, extensionVersion }),
      ).not.toHaveProperty("version");
    },
  );

  it("suggests the comment mode shortcut from the constant", () => {
    expect(
      createManifest({
        storeBuild: false,
        e2e: false,
        webUrl: WEB_URL,
        extensionVersion: undefined,
      }).commands,
    ).toMatchObject({
      [TOGGLE_COMMENT_MODE_COMMAND]: { suggested_key: { default: TOGGLE_COMMENT_MODE_SHORTCUT } },
    });
  });
});
