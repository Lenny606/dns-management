import { eq } from 'drizzle-orm'
import { db } from '#/db'
import { domains } from '#/db/schema'

/** Returns every domain with all of its columns, ordered by name. */
export async function getAllDomains() {
  return db.query.domains.findMany({
    orderBy: (domain, { asc }) => [asc(domain.name)],
  })
}

export type DomainListItem = Awaited<ReturnType<typeof getAllDomains>>[number]

export async function getDomainById(id: number) {
  return db.query.domains.findFirst({
    where: eq(domains.id, id),
  })
}

export type CreateDomainInput = {
  name: string
  status: 'active' | 'inactive'
  type: 'primary' | 'secondary'
  serial: string
  folder?: string | null
  expiresAt?: Date | null
}

export type UpdateDomainInput = {
  name: string
  status: 'active' | 'inactive'
  type: 'primary' | 'secondary'
  serial: string
  folder?: string | null
  expiresAt?: Date | null
}

/** Creates a new domain and returns it. */
export async function createDomain(input: CreateDomainInput) {
  const [created] = await db.insert(domains).values(input).returning()
  return created
}

/** Updates an existing domain by id and returns it. */
export async function updateDomain(id: number, input: UpdateDomainInput) {
  const [updated] = await db
    .update(domains)
    .set(input)
    .where(eq(domains.id, id))
    .returning()
  return updated
}

/** Deletes a domain by id. */
export async function deleteDomain(id: number) {
  const [deleted] = await db
    .delete(domains)
    .where(eq(domains.id, id))
    .returning()
  return deleted
}


