import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { dismissReminder, getActiveReminders } from '#/repositories/reminder-repository'

export const fetchActiveRemindersFn = createServerFn({ method: 'GET' }).handler(async () => {
  return getActiveReminders()
})

export const dismissReminderFn = createServerFn({ method: 'POST' })
  .validator(z.number())
  .handler(async ({ data: id }) => {
    return dismissReminder(id)
  })
