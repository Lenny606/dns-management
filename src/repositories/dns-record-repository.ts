import { eq } from 'drizzle-orm'
import { db } from '#/db'
import { dnsRecords } from '#/db/schema'

export type DnsRecordListItem = {
  id: number
  domain: string
  type: string
  value: string
  ttl: number
  createdAt: Date | null
}

/**
 * Returns all A records in the database together with the domain they belong to.
 * Data-access layer — only ever runs on the server (uses better-sqlite3).
 */
export async function getAllDnsRecords(): Promise<DnsRecordListItem[]> {
  const rows = await db.query.dnsRecords.findMany({
    where: eq(dnsRecords.type, 'A'),
    orderBy: (records, { asc }) => [asc(records.value)],
    with: {
      domain: {
        columns: { name: true },
      },
    },
  })

  return rows.map((record) => ({
    id: record.id,
    domain: record.domain.name,
    type: record.type,
    value: record.value,
    ttl: record.ttl,
    createdAt: record.createdAt,
  }))
}