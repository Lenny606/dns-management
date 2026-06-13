import { eq } from 'drizzle-orm'
import { db } from '#/db'
import { dnsRecords } from '#/db/schema'

export const DNS_RECORD_TYPES = ['A', 'AAAA', 'CNAME', 'MX', 'TXT'] as const
export type DnsRecordType = (typeof DNS_RECORD_TYPES)[number]

export type DnsRecordListItem = {
  id: number
  domainId: number
  domain: string
  type: string
  value: string
  ttl: number
  createdAt: Date | null
}

export type DomainOption = {
  id: number
  name: string
}

export type CreateDnsRecordInput = {
  domainId: number
  type: DnsRecordType
  value: string
  ttl: number
}

export type UpdateDnsRecordInput = {
  type: DnsRecordType
  value: string
  ttl: number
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
    domainId: record.domainId,
    domain: record.domain.name,
    type: record.type,
    value: record.value,
    ttl: record.ttl,
    createdAt: record.createdAt,
  }))
}

/** Lightweight domain list for the "new record" form's domain picker. */
export async function getDomainOptions(): Promise<DomainOption[]> {
  return db.query.domains.findMany({
    columns: { id: true, name: true },
    orderBy: (domain, { asc }) => [asc(domain.name)],
  })
}

/** Creates a new DNS record and returns it. */
export async function createDnsRecord(input: CreateDnsRecordInput) {
  const [created] = await db.insert(dnsRecords).values(input).returning()
  return created
}

/** Updates an existing DNS record by id and returns it (undefined if not found). */
export async function updateDnsRecord(id: number, input: UpdateDnsRecordInput) {
  const [updated] = await db
    .update(dnsRecords)
    .set(input)
    .where(eq(dnsRecords.id, id))
    .returning()
  return updated
}