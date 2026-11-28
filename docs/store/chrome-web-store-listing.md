# Chrome Web Store listing

Texts to paste into the Developer Dashboard. Limits: name 75, summary 132 characters.

## Store listing

**Name:** Sitenote

**Category:** Developer Tools

**Language:** English

**Summary:**

Figma-style comments on any live website. Pin feedback, discuss it with your team, send it to ClickUp or Jira.

**Description:**

Sitenote lets you leave Figma-style comments directly on any live website.

Click an element or select text, drop a pin and discuss it in a thread with your team. Every comment carries the context a developer needs, so nobody has to ask "which page, which browser, what did you see?".

What you get
- Pin a comment to a page element or to a text selection. The pin follows the element when the layout or the language changes.
- Threads with replies, @mentions and Open / Resolved status, updated live for everyone on the page.
- Automatic context on every comment: a screenshot, the viewport and breakpoint, the browser, recent console errors and failed network requests.
- Optional tab recording with a list of the steps taken, so a bug can be replayed.
- Team workspaces. Clients join as guests through an invite link, with no sign-up.
- Deep links to a single comment that open the page and scroll to the pin.
- A web dashboard with every comment across sites and pages.
- ClickUp and Jira: turn a comment into a task, or link it to an existing issue, in one click.
- Email notifications for replies and mentions.

Privacy by design
- Sitenote asks for no access to websites when you install it. You turn it on for a site, and Chrome asks you to allow that site.
- It runs only on the sites you enabled.
- No analytics and no advertising trackers.

Try it without installing: https://sitenote-tau.vercel.app/demo

Shortcut: Alt+Shift+C toggles comment mode.

## Single purpose

Sitenote has one purpose: to let people leave, discuss and track comments pinned to elements of live web pages.

## Permission justifications

| Permission | Why it is needed |
|---|---|
| storage | Keeps the sign-in session, the extension settings and the list of sites where the user turned Sitenote on. |
| identity | Opens the Google sign-in window (`launchWebAuthFlow`) when the user chooses to sign in with Google. |
| alarms | Schedules the refresh of the sign-in session before it expires, because the service worker is not always running. |
| scripting | Registers the comment widget as a content script at runtime, only for the sites the user enabled. |
| activeTab | Lets the user start commenting on the current tab from the toolbar button, the shortcut or the context menu, without a broader grant. |
| contextMenus | Adds the "Comment on this element" item to the right-click menu. |
| tabCapture | Records the current tab as a video when the user presses Record, to attach a bug reproduction to a comment. Used only on user action. |
| offscreen | Hosts the recorder (media APIs are not available in the service worker). |
| Optional host permissions (`http://*/*`, `https://*/*`) | Requested per site, at the moment the user enables Sitenote on that site, so the comment widget can be injected and the page can be read to anchor and capture comments. Nothing is requested at install time. |

## Privacy practices tab

**Remote code:** No. All code is in the package.

**Data collected** (tick):
- Personally identifiable information: email address and display name, for the account.
- Authentication information: the sign-in session token, stored in extension storage.
- Website content: text of the comments, page address and title, screenshots, console errors, failed network requests, optional tab recordings, only for the pages where the user comments.
- User activity: the steps (clicks, navigation) of a recording the user starts.

**Certify:**
- Data is not sold to third parties.
- Data is not used or transferred for purposes unrelated to the single purpose.
- Data is not used for creditworthiness or lending.

**Privacy policy URL:** `<web app URL>/privacy`

## Assets

| Asset | Size | File |
|---|---|---|
| Icon | 128x128 | `apps/extension/public/icon/128.png` |
| Screenshots | 1280x800 (up to 5) | `docs/store/screenshots/` |
| Small promo tile | 440x280 | `docs/store/promo-small.png` |

## Contact and trader

The support email and the trader details come from the developer account. The same email goes into `NEXT_PUBLIC_SUPPORT_EMAIL` on Vercel so the privacy policy shows it.
