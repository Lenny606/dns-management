import { toolDefinition } from '@tanstack/ai'
import { z } from 'zod'
import { db } from '../db'
import { domains, dnsRecords } from '../db/schema'
import { eq, and } from 'drizzle-orm'

// Shared definitions
export const getDnsInfoDef = toolDefinition({
  name: 'get_dns_info',
  description: 'Get DNS information for a domain',
  inputSchema: z.object({
    domain: z.string().describe('The domain to look up'),
  }),
  outputSchema: z.object({
    records: z.array(z.object({
      type: z.string(),
      value: z.string(),
      ttl: z.number(),
    })),
  }),
})

export const updateDnsRecordDef = toolDefinition({
  name: 'update_dns_record',
  description: 'Update a DNS record for a domain',
  inputSchema: z.object({
    domain: z.string().describe('The domain to update'),
    type: z.enum(['A', 'AAAA', 'CNAME', 'MX', 'TXT']).describe('The record type'),
    value: z.string().describe('The new value for the record'),
  }),
  outputSchema: z.object({
    success: z.boolean(),
    message: z.string(),
  }),
})

// Server implementations
export const getDnsInfo = getDnsInfoDef.server(async ({ domain }) => {
  console.log(`Getting DNS info for ${domain}`)
  
  const domainData = await db.query.domains.findFirst({
    where: eq(domains.name, domain),
    with: {
      records: true
    }
  })

  if (!domainData) {
    return { records: [] }
  }

  return {
    records: domainData.records.map(r => ({
      type: r.type,
      value: r.value,
      ttl: r.ttl
    }))
  }
})

export const updateDnsRecord = updateDnsRecordDef.server(async ({ domain, type, value }) => {
  console.log(`Updating DNS record for ${domain}: ${type} -> ${value}`)
  
  const domainData = await db.query.domains.findFirst({
    where: eq(domains.name, domain)
  })

  if (!domainData) {
    return {
      success: false,
      message: `Domain ${domain} not found`
    }
  }

  await db.update(dnsRecords)
    .set({ value })
    .where(and(
      eq(dnsRecords.domainId, domainData.id),
      eq(dnsRecords.type, type)
    ))

  return {
    success: true,
    message: `Successfully updated ${type} record for ${domain} to ${value}`,
  }
})
