import { EXTENSION_STORE_URL } from "@sitenote/core";
import { PUBLIC_FOCUS_CLASS } from "../public-styles";

export function LandingInstall() {
  return (
    <section
      id="install"
      aria-labelledby="install-heading"
      className="mx-auto w-full max-w-6xl scroll-mt-20 px-6 py-24"
    >
      <div className="flex flex-col gap-12 rounded-2xl bg-neutral-900 px-8 py-12 text-white sm:px-12 lg:grid lg:grid-cols-2 lg:items-center lg:gap-16">
        <div className="flex flex-col gap-4">
          <span className="w-fit rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-neutral-200">
            Chrome extension
          </span>
          <h2 id="install-heading" className="text-3xl font-bold tracking-tight">
            Install the extension
          </h2>
          <p className="leading-7 text-neutral-300">
            Sitenote is a Chrome extension (Manifest V3). Install it from the Chrome Web Store.
          </p>
        </div>
        <div className="flex flex-col gap-6">
          <a
            href={EXTENSION_STORE_URL}
            target="_blank"
            rel="noreferrer"
            className={`inline-flex w-fit items-center justify-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-neutral-900 shadow-sm hover:bg-neutral-100 ${PUBLIC_FOCUS_CLASS}`}
          >
            Add to Chrome
          </a>
        </div>
      </div>
    </section>
  );
}
