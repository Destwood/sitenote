import * as core from "@sitenote/core";
import { STEP_SELECTOR_MAX, type RecordingStep } from "@sitenote/core";
import { afterEach, beforeEach, describe, expect, it, vi, type Mock } from "vitest";

import { createStepRecorder, type StepRecorder } from ".";

const START = 1_700_000_000_000;

let recorders: StepRecorder[] = [];
let send: Mock<(step: RecordingStep) => void>;

function makeRecorder(): StepRecorder {
  const recorder = createStepRecorder({
    doc: document,
    win: window,
    now: () => Date.now(),
    send,
  });
  recorders.push(recorder);
  return recorder;
}

function sent(): RecordingStep[] {
  return send.mock.calls.map(([step]) => step);
}

function trusted(event: Event): Event {
  Object.defineProperty(event, "isTrusted", { value: true });
  return event;
}

function click(target: Element): void {
  target.dispatchEvent(trusted(new MouseEvent("click", { bubbles: true, composed: true })));
}

function change(target: Element): void {
  target.dispatchEvent(trusted(new Event("change", { bubbles: true, composed: true })));
}

function submit(target: Element, submitter: HTMLElement | null = null): void {
  target.dispatchEvent(trusted(new SubmitEvent("submit", { bubbles: true, submitter })));
}

function mount(html: string): void {
  const container = document.createElement("div");
  container.innerHTML = html;
  document.body.append(container);
}

function el(selector: string): HTMLElement {
  const found = document.querySelector<HTMLElement>(selector);
  if (found === null) {
    throw new Error(`missing ${selector}`);
  }
  return found;
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(START);
  history.replaceState(null, "", "/start");
  document.body.innerHTML = "";
  recorders = [];
  send = vi.fn<(step: RecordingStep) => void>();
});

afterEach(() => {
  for (const recorder of recorders) {
    recorder.stop();
  }
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("createStepRecorder", () => {
  it.each([
    ['<a href="/user/a"><span>Anna Trainer</span></a>', "/user/a"],
    ['<a href="/user/a?tab=info#bio"><span>Anna Trainer</span></a>', "/user/a?tab=info#bio"],
    ['<a href="https://elsewhere.test/user/a"><span>Anna Trainer</span></a>', undefined],
    ['<a href="javascript:void(0)"><span>Anna Trainer</span></a>', undefined],
    ['<a href="#bio"><span>Anna Trainer</span></a>', undefined],
    ['<a href="mailto:anna@example.test"><span>Anna Trainer</span></a>', undefined],
    ['<a href="tel:123"><span>Anna Trainer</span></a>', undefined],
    ["<button><span>Anna Trainer</span></button>", undefined],
  ])("records only same-origin link destinations from %s", (html, url) => {
    mount(html);
    makeRecorder().start(START);
    const target = el("span");
    target.addEventListener("click", (event) => {
      event.preventDefault();
    });
    target.dispatchEvent(
      trusted(new MouseEvent("click", { bubbles: true, composed: true, cancelable: true })),
    );
    expect(sent()).toHaveLength(1);
    expect(sent()[0]).toMatchObject({ kind: "click", label: "Anna Trainer" });
    if (url === undefined) {
      expect(sent()[0]).not.toHaveProperty("url");
    } else {
      expect(sent()[0]?.url).toBe(url);
    }
    const steps = sent();
    expect(core.stepsToPlaywright(window.location.href, steps)).toBe(
      core.stepsToPlaywright(
        window.location.href,
        steps.map((step) => ({
          t: step.t,
          kind: step.kind,
          selector: step.selector,
          label: step.label,
        })),
      ),
    );
  });

  it("records toolbar actions synchronously and keeps polling after a restart", () => {
    const navigation = Object.assign(new EventTarget(), { currentEntry: { index: 2 } });
    Object.defineProperty(window, "navigation", { value: navigation, configurable: true });
    const recorder = makeRecorder();
    const navigate = (navigationType: string, index: number, userInitiated = true): void => {
      navigation.dispatchEvent(
        Object.assign(new Event("navigate"), {
          userInitiated,
          navigationType,
          destination: { index },
        }),
      );
    };
    try {
      recorder.start(START);
      vi.advanceTimersByTime(100);
      navigate("reload", 2);
      navigate("traverse", 1);
      navigate("traverse", 3);
      expect(sent()).toEqual([
        { t: 100, kind: "reload", selector: "", label: "" },
        { t: 100, kind: "back", selector: "", label: "" },
        { t: 100, kind: "forward", selector: "", label: "" },
      ]);
      navigate("reload", 2, false);
      navigate("traverse", 1, false);
      navigate("traverse", 3, false);
      navigate("push", 3);
      navigate("replace", 2);
      navigate("traverse", 2);
      expect(sent()).toHaveLength(3);
      history.pushState(null, "", "/previous");
      vi.advanceTimersByTime(500);
      expect(sent().at(-1)).toEqual({
        t: 500,
        kind: "navigate",
        selector: "",
        label: "",
        url: "/previous",
      });
      recorder.stop();
      navigate("reload", 2);
      expect(sent()).toHaveLength(4);
      recorder.start(START, { announceNavigation: true });
      expect(sent().at(-1)).toEqual({
        t: 600,
        kind: "navigate",
        selector: "",
        label: "",
        url: "/previous",
      });
      navigate("reload", 2);
      expect(sent()).toHaveLength(6);
    } finally {
      recorder.stop();
      Reflect.deleteProperty(window, "navigation");
    }
  });

  it("starts and stops without the Navigation API", () => {
    expect(Reflect.get(window, "navigation")).toBeUndefined();
    const recorder = makeRecorder();
    recorder.start(START);
    expect(recorder.active()).toBe(true);
    recorder.stop();
    expect(recorder.active()).toBe(false);
    expect(sent()).toEqual([]);
  });

  it("records a click on a button nested in spans with the button's label and selector", () => {
    mount('<button class="primary"><span><span>Save draft</span></span></button>');
    const recorder = makeRecorder();
    recorder.start(START);

    click(el("button.primary > span > span"));

    expect(sent()).toEqual([
      {
        t: 0,
        kind: "click",
        selector: expect.any(String) as string,
        label: "Save draft",
      },
    ]);
    expect(document.querySelector(sent()[0]?.selector ?? "")).toBe(el("button.primary"));
  });

  it("prefers aria-label over the visible text of a clicked control", () => {
    mount('<a href="/x" aria-label="Open menu"><span>Menu</span></a>');
    const recorder = makeRecorder();
    recorder.start(START);

    click(el("a span"));

    expect(sent()).toEqual([expect.objectContaining({ kind: "click", label: "Open menu" })]);
  });

  it("adds nth-of-type to only the last segment of a non-unique selector", () => {
    mount(
      '<section><div class="slide">One</div><span>Gap</span><div class="slide">Two</div></section>',
    );
    vi.spyOn(core, "buildCssSelector").mockReturnValue("section > div.slide");
    makeRecorder().start(START);
    const target = el("div.slide:nth-of-type(2)");

    click(target);

    expect(sent()[0]?.selector).toBe("section > div.slide:nth-of-type(2)");
    expect([...document.querySelectorAll(sent()[0]?.selector ?? "")]).toEqual([target]);
  });

  it("leaves an already unique selector untouched", () => {
    mount('<button id="save">Save</button><button>Cancel</button>');
    vi.spyOn(core, "buildCssSelector").mockReturnValue("#save");
    makeRecorder().start(START);

    click(el("#save"));

    expect(sent()[0]?.selector).toBe("#save");
  });

  it("keeps the original selector when the nth-of-type suffix exceeds the limit", () => {
    const className = "s".repeat(STEP_SELECTOR_MAX - "div.".length);
    const selector = `div.${className}`;
    mount(`<div class="${className}">One</div><div class="${className}">Two</div>`);
    vi.spyOn(core, "buildCssSelector").mockReturnValue(selector);
    makeRecorder().start(START);
    const target = el(`${selector}:nth-of-type(2)`);
    expect([...document.querySelectorAll(`${selector}:nth-of-type(2)`)]).toEqual([target]);

    click(target);

    expect(sent()[0]?.selector).toBe(selector);
  });

  it("keeps the original selector when the suffix still matches multiple elements", () => {
    mount("<section><button>One</button><button>Two</button></section>".repeat(2));
    vi.spyOn(core, "buildCssSelector").mockReturnValue("button");
    makeRecorder().start(START);

    click(el("button:nth-of-type(2)"));

    expect(sent()[0]?.selector).toBe("button");
  });

  it("keeps the original selector when no sibling shares the element's tag", () => {
    mount("<section><button>Save</button><span>Other</span></section>".repeat(2));
    vi.spyOn(core, "buildCssSelector").mockReturnValue("button");
    makeRecorder().start(START);

    click(el("button"));

    expect(sent()[0]?.selector).toBe("button");
  });

  it("keeps an invalid selector without interrupting recording", () => {
    mount("<button>Save</button>");
    vi.spyOn(core, "buildCssSelector").mockReturnValue("[");
    makeRecorder().start(START);

    click(el("button"));

    expect(sent()[0]?.selector).toBe("[");
  });

  it("ignores clicks into text fields and keeps clicks on checkboxes", () => {
    mount(
      '<input type="text" name="q"><textarea name="note"></textarea><input type="checkbox" id="agree" name="agree">',
    );
    const recorder = makeRecorder();
    recorder.start(START);

    click(el("input[type=text]"));
    click(el("textarea"));
    click(el("input[type=checkbox]"));

    expect(sent()).toEqual([expect.objectContaining({ kind: "click", label: "agree" })]);
  });

  it("records a labelled combobox click with its selector", () => {
    mount('<label for="x">Sport</label><input role="combobox" aria-autocomplete="list" id="x">');
    makeRecorder().start(START);

    click(el("#x"));

    expect(sent()).toEqual([
      { t: 0, kind: "click", selector: expect.any(String) as string, label: "Sport" },
    ]);
    expect(document.querySelector(sent()[0]?.selector ?? "")).toBe(el("#x"));
  });

  it.each([
    '<input aria-haspopup="listbox">',
    '<input aria-haspopup="true">',
    '<input aria-haspopup="">',
    '<input aria-autocomplete="list">',
    '<input aria-autocomplete="both">',
    '<textarea role="combobox"></textarea>',
    '<textarea aria-haspopup="listbox"></textarea>',
    '<textarea aria-autocomplete="both"></textarea>',
    '<div role="combobox"></div>',
  ])("records every click on a dropdown trigger: %s", (html) => {
    mount(html);
    makeRecorder().start(START);
    const target = el("input,textarea,[role=combobox]");

    click(target);
    click(target);

    expect(sent().map((step) => step.kind)).toEqual(["click", "click"]);
  });

  it.each([
    '<input type="text">',
    '<input type="email">',
    '<input type="number">',
    '<input aria-haspopup="false">',
    '<input aria-autocomplete="inline">',
    "<select><option>One</option></select>",
    '<select aria-haspopup="listbox"><option>One</option></select>',
    "<textarea></textarea>",
    '<input type="password" role="combobox">',
    '<input autocomplete="cc-number" role="combobox">',
  ])("ignores clicks on ordinary or sensitive fields: %s", (html) => {
    mount(html);
    makeRecorder().start(START);

    click(el("input,select,textarea"));

    expect(sent()).toEqual([]);
  });

  it("still records a combobox change after its opening click", () => {
    mount('<label for="x">Sport</label><input role="combobox" id="x">');
    makeRecorder().start(START);

    click(el("#x"));
    change(el("#x"));

    expect(sent()).toEqual([
      { t: 0, kind: "click", selector: expect.any(String) as string, label: "Sport" },
      { t: 0, kind: "input", selector: expect.any(String) as string, label: "Sport" },
    ]);
  });

  it("records opening a combobox before clicking its popup option", () => {
    mount('<label for="x">Sport</label><input role="combobox" id="x">');
    makeRecorder().start(START);

    click(el("#x"));
    const listbox = document.createElement("ul");
    listbox.setAttribute("role", "listbox");
    listbox.innerHTML = '<li role="option" id="x-option-0">Swimming</li>';
    document.body.append(listbox);
    click(el("#x-option-0"));

    expect(sent()).toMatchObject([
      { kind: "click", label: "Sport" },
      { kind: "click", label: "Swimming" },
    ]);
    expect(sent().map((step) => document.querySelector(step.selector))).toEqual([
      el("#x"),
      el("#x-option-0"),
    ]);
  });

  it("records an input step on change without ever reading the typed value", () => {
    mount(
      '<label for="email">Email</label><input id="email" type="email" value="ann@example.test">',
    );
    const recorder = makeRecorder();
    recorder.start(START);

    const field = el("#email") as HTMLInputElement;
    field.value = "typed-secret@example.test";
    change(field);

    expect(sent()).toEqual([
      { t: 0, kind: "input", selector: expect.any(String) as string, label: "Email" },
    ]);
    expect(JSON.stringify(sent())).not.toContain("example.test");
  });

  it("uses only the accessible name for password and card fields", () => {
    mount(
      '<input type="password" name="secret" placeholder="Password"><input autocomplete="section-pay cc-number" name="cc" placeholder="Card" value="4111111111111111"><span id="card">Card number</span><input type="text" autocomplete="cc-exp" aria-labelledby="card" value="12/30">',
    );
    const recorder = makeRecorder();
    recorder.start(START);

    change(el("input[type=password]"));
    change(el("input[name=cc]"));
    change(el("input[autocomplete='cc-exp']"));

    expect(sent().map((step) => step.label)).toEqual(["", "", "Card number"]);
    expect(JSON.stringify(sent())).not.toMatch(/4111|12\/30/);
  });

  it("records a submit with the form's selector and label", () => {
    mount('<form id="checkout" aria-label="Checkout"><input name="city"></form>');
    const recorder = makeRecorder();
    recorder.start(START);

    submit(el("form"));

    expect(sent()).toEqual([
      { t: 0, kind: "submit", selector: expect.any(String) as string, label: "Checkout" },
    ]);
    expect(document.querySelector(sent()[0]?.selector ?? "")).toBe(el("form"));
  });

  it("records a button click and its form submission as one action", () => {
    mount('<form><button id="save">Save</button></form>');
    makeRecorder().start(START);
    const button = el("#save");

    click(button);
    submit(el("form"), button);
    vi.advanceTimersByTime(1);
    submit(el("form"), button);

    expect(sent().map((step) => step.kind)).toEqual(["click", "submit"]);
  });

  it("records one action for each checkbox toggle and select change", () => {
    mount(
      '<label for="agree">Agree</label><input id="agree" type="checkbox"><select><option>One</option></select>',
    );
    makeRecorder().start(START);

    click(el("label"));
    click(el("#agree"));
    change(el("#agree"));
    click(el("#agree"));
    change(el("#agree"));
    click(el("select"));
    change(el("select"));

    expect(sent().map((step) => step.kind)).toEqual(["click", "click", "input"]);
  });

  it("records a navigation when the location changes", () => {
    const recorder = makeRecorder();
    recorder.start(START);

    history.pushState(null, "", "/next?plan=pro#top");
    vi.advanceTimersByTime(500);

    expect(sent()).toEqual([
      { t: 500, kind: "navigate", selector: "", label: "", url: "/next?plan=pro#top" },
    ]);
  });

  it("announces the current page once at start when asked to", () => {
    const recorder = makeRecorder();
    recorder.start(START, { announceNavigation: true });

    expect(sent()).toEqual([{ t: 0, kind: "navigate", selector: "", label: "", url: "/start" }]);
  });

  it("records a changed URL before the next action even before the polling timer", () => {
    mount('<button id="save">Save</button><button id="next">Next</button>');
    makeRecorder().start(START);

    click(el("#save"));
    history.pushState(null, "", "/next");
    click(el("#next"));
    vi.advanceTimersByTime(500);

    expect(sent()).toMatchObject([
      { kind: "click", label: "Save" },
      { kind: "navigate", url: "/next" },
      { kind: "click", label: "Next" },
    ]);
  });

  it("does not announce the page at start by default", () => {
    makeRecorder().start(START);

    expect(send).not.toHaveBeenCalled();
  });

  it("ignores events from inside the sitenote root", () => {
    mount('<sitenote-root><button>Comment</button><input type="checkbox"></sitenote-root>');
    const recorder = makeRecorder();
    recorder.start(START);

    click(el("sitenote-root button"));
    click(el("sitenote-root input"));

    expect(send).not.toHaveBeenCalled();
  });

  it("ignores untrusted events", () => {
    mount('<button>Save</button><input type="checkbox" name="agree">');
    const recorder = makeRecorder();
    recorder.start(START);

    el("button").click();
    el("input").dispatchEvent(new Event("change", { bubbles: true }));

    expect(send).not.toHaveBeenCalled();
  });

  it("stops every listener and timer", () => {
    mount('<button>Save</button><input id="name" type="text">');
    const recorder = makeRecorder();
    recorder.start(START);

    recorder.stop();
    click(el("button"));
    change(el("#name"));
    history.pushState(null, "", "/after-stop");
    vi.advanceTimersByTime(1000);

    expect(send).not.toHaveBeenCalled();
    expect(recorder.active()).toBe(false);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("starts again without doubling listeners or timers", () => {
    mount("<button>Save</button>");
    const recorder = makeRecorder();
    recorder.start(START);
    recorder.start(START);

    click(el("button"));

    expect(send).toHaveBeenCalledTimes(1);
    expect(vi.getTimerCount()).toBe(1);
    expect(recorder.active()).toBe(true);
  });

  it("reports the time relative to the start of the recording", () => {
    mount("<button>Save</button>");
    const recorder = makeRecorder();
    recorder.start(START);
    vi.advanceTimersByTime(1200);

    click(el("button"));

    expect(sent()).toEqual([expect.objectContaining({ t: 1200 })]);
  });

  it("keeps repeated clicks on the same element", () => {
    mount("<button>Save</button>");
    const recorder = makeRecorder();
    recorder.start(START);

    click(el("button"));
    click(el("button"));
    vi.advanceTimersByTime(300);
    click(el("button"));

    expect(send).toHaveBeenCalledTimes(3);
  });
});
