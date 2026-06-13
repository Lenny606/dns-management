import { toolDefinition } from '@tanstack/ai'
import { z } from 'zod'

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
  // Mock data
  return {
    records: [
      { type: 'A', value: '192.168.1.1', ttl: 3600 },
      { type: 'MX', value: 'mail.example.com', ttl: 3600 },
    ],
  }
})

export const updateDnsRecord = updateDnsRecordDef.server(async ({ domain, type, value }) => {
  console.log(`Updating DNS record for ${domain}: ${type} -> ${value}`)
  // Mock success
  return {
    success: true,
    message: `Successfully updated ${type} record for ${domain} to ${value}`,
  }
})
