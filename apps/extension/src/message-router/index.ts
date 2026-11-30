import { parsePageUrl } from "@sitenote/core";

import type { AuthService } from "../auth-service";
import type { DataService } from "../data-service";
import type { EnabledEntry } from "../enablement-store";
import { requestSchema, type DataByRequestType, type ExtensionRequest } from "../messages";
import { failure, success, type MessageResult } from "@sitenote/widget";
import type { NotificationCenter } from "../notification-center";
import type { RecordingPreference } from "../recording-preference";
import type { RecordingService } from "../recording-service";
import type { RecordingDraftService } from "../recording-draft-service";
import type { ReplayProgressService } from "../replay-progress";
import type { ResolvedPreference } from "../resolved-preference";
import type { ScreenshotService } from "../screenshot-service";
import type { SelectionPlacementPreference } from "../selection-placement";
import type { SiteEnablement } from "../site-enablement";

export interface RouterSender {
  frameId?: number | undefined;
  id?: string | undefined;
  url?: string | undefined;
  tab?: { id?: number | undefined; windowId?: number | undefined } | undefined;
}

export interface MessageRouterDeps {
  extensionId: string;
  service: AuthService;
  data: DataService;
  enablement: SiteEnablement;
  notifications: Pick<NotificationCenter, "list" | "markRead" | "markAllRead">;
  screenshots: ScreenshotService;
  recordings: RecordingService;
  recordingDrafts?: RecordingDraftService;
  replay: ReplayProgressService;
  preferences: ResolvedPreference;
  selectionPlacement: SelectionPlacementPreference;
  recordingPlacement: RecordingPreference;
  getEnabledSite: (origin: string) => Promise<EnabledEntry | null>;
  onWake: () => Promise<void>;
  handleTestMessage?: ((message: unknown) => boolean) | undefined;
  track?: ((event: string) => void) | undefined;
}

export type RouterResponse = MessageResult<DataByRequestType[ExtensionRequest["type"]]>;

export type MessageRouter = (message: unknown, sender: RouterSender) => Promise<RouterResponse>;

type SenderKind = "extensionPage" | "contentScript" | "foreign";

const TRACKED_EVENTS: Partial<Record<ExtensionRequest["type"], string>> = {
  "threads.create": "thread_created",
  "comments.create": "comment_created",
  "threads.setStatus": "thread_status_changed",
  "auth.verifyCode": "signed_in",
  "auth.signInWithGoogle": "signed_in",
  "auth.signOut": "signed_out",
  "sites.enable": "site_enabled",
  "sites.disable": "site_disabled",
  "recording.start": "recording_started",
  "clickup.createTask": "clickup_task_created",
  "jira.linkIssue": "jira_issue_linked",
  "threads.setShare": "thread_share_changed",
};

const PAGE_SCOPED: ReadonlySet<ExtensionRequest["type"]> = new Set([
  "threads.list",
  "threads.listSite",
  "threads.create",
  "threads.setStatus",
  "comments.create",
  "comments.update",
  "comments.delete",
  "members.list",
  "threads.screenshotUrl",
  "threads.recordingUrl",
  "threads.replaySource",
  "screenshot.capture",
  "preferences.get",
  "preferences.set",
  "clickup.status",
  "clickup.createTask",
  "jira.status",
  "jira.linkIssue",
  "threads.getShare",
  "threads.setShare",
  "recording.step",
  "recording.draft",
  "replay.save",
  "replay.load",
  "replay.clear",
]);

export function senderOriginOf(sender: RouterSender): string | null {
  const url = sender.url === undefined ? null : URL.parse(sender.url);
  return url === null ? null : url.origin;
}

export function createMessageRouter(deps: MessageRouterDeps): MessageRouter {
  const {
    service,
    data,
    enablement,
    notifications,
    screenshots,
    recordings,
    replay,
    preferences,
    selectionPlacement,
    recordingPlacement,
  } = deps;
  const extensionPrefix = `chrome-extension://${deps.extensionId}/`;

  function classify(sender: RouterSender): SenderKind {
    if (sender.id !== deps.extensionId) {
      return "foreign";
    }
    if (sender.url?.startsWith(extensionPrefix) === true) {
      return "extensionPage";
    }
    return sender.tab === undefined ? "foreign" : "contentScript";
  }

  async function authorizePage(
    request: ExtensionRequest,
    sender: RouterSender,
  ): Promise<RouterResponse | null> {
    const origin = senderOriginOf(sender);
    if (sender.tab === undefined || origin === null) {
      return failure("forbidden_sender");
    }
    const enabled = await deps.getEnabledSite(origin);
    if (enabled === null) {
      return failure("forbidden");
    }
    if (
      request.type === "threads.list" ||
      request.type === "threads.create" ||
      request.type === "recording.draft"
    ) {
      const threadRequest = request.type === "recording.draft" ? request.draft : request;
      const sameSite = enabled.siteId === threadRequest.siteId;
      const samePage = parsePageUrl(threadRequest.pageUrl)?.site === origin;
      if (!sameSite || !samePage) {
        return failure("forbidden");
      }
    }
    if (request.type === "threads.listSite" && enabled.siteId !== request.siteId) {
      return failure("forbidden");
    }
    if (request.type === "members.list" && enabled.workspaceId !== request.workspaceId) {
      return failure("forbidden");
    }
    if (
      (request.type === "preferences.get" || request.type === "preferences.set") &&
      enabled.siteId !== request.siteId
    ) {
      return failure("forbidden");
    }
    return null;
  }

  async function dispatch(
    request: ExtensionRequest,
    sender: RouterSender,
    kind: SenderKind,
  ): Promise<RouterResponse> {
    switch (request.type) {
      case "auth.getState":
        return service.getState();
      case "auth.sendCode":
        return service.sendCode(request.email);
      case "auth.verifyCode":
        return service.verifyCode(request.email, request.code);
      case "auth.signInWithGoogle":
        return service.signInWithGoogle();
      case "auth.signOut":
        return service.signOut();
      case "sites.forOrigin":
        return data.forOrigin(request);
      case "threads.list":
        return data.listThreads(request);
      case "threads.listSite":
        return data.listSiteThreads(request);
      case "threads.create":
        return data.createThread(request, { tabId: sender.tab?.id });
      case "threads.screenshotUrl":
        return data.screenshotUrl(request);
      case "threads.recordingUrl":
        return data.recordingUrl(request);
      case "threads.replaySource":
        return data.replaySource(request);
      case "recording.prepare":
        return deps.recordingDrafts?.prepare(request.tabId) ?? failure("recording_failed");
      case "recording.draft": {
        const tabId = sender.tab?.id;
        return tabId === undefined
          ? failure("forbidden_sender")
          : (deps.recordingDrafts?.submit(tabId, request.draft) ?? failure("recording_failed"));
      }
      case "recording.start":
        return deps.recordingDrafts?.start(request) ?? recordings.start(request);
      case "recording.stop":
        return recordings.stop(kind === "contentScript" ? sender.tab?.id : request.tabId);
      case "recording.status":
        return recordings.status(kind === "contentScript" ? sender.tab?.id : request.tabId);
      case "recording.finished":
        return recordings.onFinished(request);
      case "recording.heartbeat":
        return success(null);
      case "recording.step": {
        const tabId = sender.tab?.id;
        if (tabId === undefined) {
          return failure("forbidden_sender");
        }
        return recordings.addStep(tabId, request.step);
      }
      case "replay.save": {
        const tabId = sender.tab?.id;
        if (tabId === undefined) {
          return failure("forbidden_sender");
        }
        await replay.save(tabId, request.progress);
        return success(null);
      }
      case "replay.load": {
        const tabId = sender.tab?.id;
        if (tabId === undefined) {
          return failure("forbidden_sender");
        }
        return success(await replay.load(tabId));
      }
      case "replay.clear": {
        const tabId = sender.tab?.id;
        if (tabId === undefined) {
          return failure("forbidden_sender");
        }
        await replay.clear(tabId);
        return success(null);
      }
      case "screenshot.capture": {
        const tabId = sender.tab?.id;
        const windowId = sender.tab?.windowId;
        const origin = senderOriginOf(sender);
        if (tabId === undefined || windowId === undefined || origin === null) {
          return failure("forbidden_sender");
        }
        return screenshots.capture(
          { tabId, windowId, origin },
          { rect: request.rect, devicePixelRatio: request.devicePixelRatio },
        );
      }
      case "preferences.get":
        return success({ showResolved: await preferences.load(request.siteId) });
      case "preferences.set":
        try {
          await preferences.save(request.siteId, request.showResolved);
          return success(null);
        } catch {
          return failure("unknown");
        }
      case "preferences.getRecordingPlacement":
        try {
          return success(await recordingPlacement.load());
        } catch {
          return failure("unknown");
        }
      case "preferences.setRecordingPlacement":
        try {
          await recordingPlacement.save(request.placement);
          return success(null);
        } catch {
          return failure("unknown");
        }
      case "preferences.getSelectionPlacement":
        return success(await selectionPlacement.load());
      case "preferences.setSelectionPlacement":
        try {
          await selectionPlacement.save(request.placement);
          return success(null);
        } catch {
          return failure("unknown");
        }
      case "threads.setStatus":
        return data.setThreadStatus(request);
      case "comments.create":
        return data.createComment(request);
      case "comments.update":
        return data.updateComment(request);
      case "comments.delete":
        return data.deleteComment(request);
      case "workspaces.list":
        return data.listWorkspaces();
      case "members.list":
        return data.listMembers(request);
      case "notifications.list":
        return notifications.list(request.limit);
      case "notifications.markRead":
        return notifications.markRead(request.ids);
      case "notifications.markAllRead":
        return notifications.markAllRead();
      case "sites.enable":
        return enablement.enable(request);
      case "sites.disable":
        return enablement.disable(request.origin);
      case "sites.switchWorkspace":
        return enablement.switchWorkspace(request);
      case "sites.setErrorCapture":
        return enablement.setErrorCapture(request);
      case "clickup.status":
        return data.clickUpStatus(request);
      case "clickup.createTask":
        return data.clickUpCreateTask(request);
      case "jira.status":
        return data.jiraStatus(request);
      case "jira.linkIssue":
        return data.jiraLinkIssue(request);
      case "threads.getShare":
        return data.getShare(request);
      case "threads.setShare":
        return data.setShare(request);
    }
  }

  return async (message, sender) => {
    const kind = classify(sender);
    if (kind === "foreign") {
      return failure("forbidden_sender");
    }
    if (kind === "extensionPage" && deps.handleTestMessage?.(message) === true) {
      return success(null);
    }
    const parsed = requestSchema.safeParse(message);
    if (!parsed.success) {
      return failure("invalid_request");
    }
    const request = parsed.data;
    if (
      request.type === "recording.draft" &&
      (kind !== "contentScript" || sender.frameId !== 0 || sender.tab?.id === undefined)
    ) {
      return failure("forbidden_sender");
    }

    if (PAGE_SCOPED.has(request.type)) {
      const denied = await authorizePage(request, sender);
      if (denied !== null) {
        return denied;
      }
    } else if (request.type === "sites.forOrigin") {
      if (kind === "contentScript" && request.origin !== senderOriginOf(sender)) {
        return failure("forbidden");
      }
    } else if (
      kind === "contentScript" &&
      (request.type === "recording.stop" || request.type === "recording.status")
    ) {
      if (
        request.type === "recording.stop" &&
        request.tabId !== undefined &&
        request.tabId !== sender.tab?.id
      ) {
        return failure("forbidden");
      }
    } else if (
      request.type !== "preferences.getSelectionPlacement" &&
      request.type !== "preferences.getRecordingPlacement" &&
      kind !== "extensionPage"
    ) {
      return failure("forbidden_sender");
    }

    await deps.onWake().catch(() => undefined);

    const result = await dispatch(request, sender, kind);
    const event = TRACKED_EVENTS[request.type];
    if (event !== undefined && result.ok) {
      deps.track?.(event);
    }
    return result;
  };
}
