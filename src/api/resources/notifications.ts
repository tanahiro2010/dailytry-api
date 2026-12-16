import * as docs from "../documents/notifications.ts";
import type {
  MarkNotificationsAsReadMutation,
  MarkNotificationsAsReadVariables,
  NotificationsQuery,
  NotificationsVariables,
} from "../generated/operations.ts";
import { Resource, throwIfMutationFailed } from "./resource.ts";

export type Notification = Extract<NotificationsQuery["viewer"], { __typename: "LoginStudent" }>["notifications"][number];

export class NotificationsResource extends Resource {
  /** Notifications, and when the student last read them. */
  async list(): Promise<{ lastViewedAt: string | null; notifications: Notification[] }> {
    const { viewer } = await this.request<NotificationsQuery, NotificationsVariables>(docs.NOTIFICATIONS, {});
    if (viewer.__typename !== "LoginStudent") return { lastViewedAt: null, notifications: [] };
    return { lastViewedAt: viewer.lastNotificationViewedAt, notifications: viewer.notifications };
  }

  /** Marks every notification as read. Returns the new last-read time. */
  async markAsRead(): Promise<string | null> {
    const data = await this.request<MarkNotificationsAsReadMutation, MarkNotificationsAsReadVariables>(
      docs.MARK_NOTIFICATIONS_AS_READ,
      {},
    );
    throwIfMutationFailed(data.updateLastNotificationViewedAt);
    return data.updateLastNotificationViewedAt.lastNotificationViewedAt;
  }
}
