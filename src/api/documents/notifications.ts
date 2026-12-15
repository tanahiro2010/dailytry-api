import { MUTATION_ERRORS } from "./fields.ts";

export const NOTIFICATIONS = `
  query Notifications {
    viewer {
      __typename
      ... on LoginStudent {
        lastNotificationViewedAt
        notifications {
          datetime
          title
          body
        }
      }
    }
  }
`;

export const MARK_NOTIFICATIONS_AS_READ = `
  mutation MarkNotificationsAsRead {
    updateLastNotificationViewedAt(input: {}) {
      lastNotificationViewedAt
      ${MUTATION_ERRORS}
    }
  }
`;
