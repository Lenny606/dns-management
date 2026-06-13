import { count } from 'drizzle-orm'
import { db } from '#/db'
import { dnsRecords, domains } from '#/db/schema'

export type DashboardStats = {
  totalDomains: number
  totalRecords: number
  activeAlerts: number
}

/**
 * Returns dashboard statistics from the database.
 */
export async function getDashboardStats(): Promise<DashboardStats> {
  const [domainsCount] = await db.select({ value: count() }).from(domains)
  const [recordsCount] = await db.select({ value: count() }).from(dnsRecords)

  return {
    totalDomains: domainsCount?.value ?? 0,
    totalRecords: recordsCount?.value ?? 0,
    activeAlerts: 0, // No alerts table yet
  }
}
