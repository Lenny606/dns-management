import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import {
  DNS_RECORD_TYPES,
  createDnsRecord,
  getDomainOptions,
  updateDnsRecord,
} from '#/repositories/dns-record-repository'

// Server boundary: each function keeps the repository (better-sqlite3) on the server.

export const fetchDomainOptions = createServerFn({ method: 'GET' }).handler(async () => {
  return getDomainOptions()
})

const createInput = z.object({
  domainId: z.number().int().positive(),
  type: z.enum(DNS_RECORD_TYPES),
  value: z.string().trim().min(1, 'Value is required'),
  ttl: z.number().int().min(0).default(3600),
})

export const createDnsRecordFn = createServerFn({ method: 'POST' })
  .validator(createInput)
  .handler(async ({ data }) => {
    return createDnsRecord(data)
  })

const updateInput = z.object({
  id: z.number().int().positive(),
  type: z.enum(DNS_RECORD_TYPES),
  value: z.string().trim().min(1, 'Value is required'),
  ttl: z.number().int().min(0).default(3600),
})

export const updateDnsRecordFn = createServerFn({ method: 'POST' })
  .validator(updateInput)
  .handler(async ({ data }) => {
    const { id, ...rest } = data
    return updateDnsRecord(id, rest)
  })
