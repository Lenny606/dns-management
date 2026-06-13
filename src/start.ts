import { createStart } from '@tanstack/react-start'

// TanStack Start entry. Used here to bootstrap server-only background work:
// the node-cron job that raises domain expiry reminders.
export const startInstance = createStart(() => {
  if (import.meta.env.SSR) {
    // Dynamic import keeps node-cron (and the DB) out of the client bundle.
    void import('./server/reminder-cron').then((m) => m.ensureReminderCron())
  }
  return {}
})
