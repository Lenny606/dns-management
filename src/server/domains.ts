import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import {
  createDomain,
  deleteDomain,
  getDomainById,
  updateDomain,
} from '#/repositories/domain-repository'

export const fetchDomainByIdFn = createServerFn({ method: 'GET' })
  .validator(z.number())
  .handler(async ({ data: id }) => {
    return getDomainById(id)
  })

const domainSchema = z.object({
  name: z.string().trim().min(1, 'Název domény je povinný'),
  status: z.enum(['active', 'inactive']),
  type: z.enum(['primary', 'secondary']),
  serial: z.string().trim().min(1, 'Sériové číslo je povinné'),
  folder: z.string().trim().nullable().optional(),
  expiresAt: z.preprocess(
    (val) => (val ? new Date(val as string | number | Date) : null),
    z.date().nullable().optional()
  ),
})

export const createDomainFn = createServerFn({ method: 'POST' })
  .validator(domainSchema)
  .handler(async ({ data }) => {
    return createDomain(data)
  })

const updateInput = domainSchema.extend({
  id: z.number().int().positive(),
})

export const updateDomainFn = createServerFn({ method: 'POST' })
  .validator(updateInput)
  .handler(async ({ data }) => {
    const { id, ...rest } = data
    return updateDomain(id, rest)
  })

export const deleteDomainFn = createServerFn({ method: 'POST' })
  .validator(z.number())
  .handler(async ({ data: id }) => {
    return deleteDomain(id)
  })

