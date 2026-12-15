import type { ApplicationStatus, Dataset } from "@/types/site";
import {
  deleteCase,
  deletePost,
  reviewApplication,
  updateSettings,
  upsertCase,
  upsertPost,
  type Clock,
  type Result,
} from "./actions";

/** Every privileged operation the admin UI can perform. */
export type AdminAction =
  | { type: "reviewApplication"; id: string; status: ApplicationStatus; adminNotes?: string }
  | { type: "saveCase"; input: unknown; originalSlug?: string }
  | { type: "deleteCase"; slug: string }
  | { type: "savePost"; input: unknown; originalSlug?: string }
  | { type: "deletePost"; slug: string }
  | { type: "saveSettings"; input: unknown };

const TYPES = new Set<AdminAction["type"]>([
  "reviewApplication",
  "saveCase",
  "deleteCase",
  "savePost",
  "deletePost",
  "saveSettings",
]);

export function isAdminAction(value: unknown): value is AdminAction {
  return (
    typeof value === "object" &&
    value !== null &&
    TYPES.has((value as { type?: AdminAction["type"] }).type as AdminAction["type"])
  );
}

export function applyAdminAction(ds: Dataset, action: AdminAction, clock: Clock): Result<unknown> {
  switch (action.type) {
    case "reviewApplication":
      return reviewApplication(ds, action.id, { status: action.status, adminNotes: action.adminNotes }, clock);
    case "saveCase":
      return upsertCase(ds, action.input, action.originalSlug);
    case "deleteCase":
      return deleteCase(ds, String(action.slug));
    case "savePost":
      return upsertPost(ds, action.input, action.originalSlug);
    case "deletePost":
      return deletePost(ds, String(action.slug));
    case "saveSettings":
      return updateSettings(ds, action.input);
  }
}
