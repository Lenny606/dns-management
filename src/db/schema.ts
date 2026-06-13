import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';
import { relations } from 'drizzle-orm';

export const domains = sqliteTable('domains', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  // doména
  name: text('name').notNull().unique(),
  // stav: aktivní / neaktivní
  status: text('status', { enum: ['active', 'inactive'] }).notNull().default('active'),
  // typ: primární / sekundární
  type: text('type', { enum: ['primary', 'secondary'] }).notNull().default('primary'),
  // sériové č. (SOA serial, e.g. 2026060703)
  serial: text('serial').notNull(),
  // složka
  folder: text('folder'),
  // platnost do (expirace) — ručně vyplňované, nullable
  expiresAt: integer('expires_at', { mode: 'timestamp' }),
  // přidáno
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
  // změněno
  updatedAt: integer('updated_at', { mode: 'timestamp' })
    .notNull()
    .$defaultFn(() => new Date())
    .$onUpdateFn(() => new Date()),
});

export const domainsRelations = relations(domains, ({ many }) => ({
  records: many(dnsRecords),
  reminders: many(domainReminders),
}));

// Perzistentní upozornění na blížící se / proběhlou expiraci domény.
// Generuje je periodická kontrola (node-cron); aktivní = dismissedAt IS NULL.
export const domainReminders = sqliteTable('domain_reminders', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  domainId: integer('domain_id').references(() => domains.id, { onDelete: 'cascade' }).notNull(),
  // soon = blíží se expirace (do lead dní), expired = po platnosti
  level: text('level', { enum: ['soon', 'expired'] }).notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
  // null = aktivní upozornění; vyplněné = uživatel zavřel
  dismissedAt: integer('dismissed_at', { mode: 'timestamp' }),
});

export const domainRemindersRelations = relations(domainReminders, ({ one }) => ({
  domain: one(domains, {
    fields: [domainReminders.domainId],
    references: [domains.id],
  }),
}));

export const dnsRecords = sqliteTable('dns_records', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  domainId: integer('domain_id').references(() => domains.id, { onDelete: 'cascade' }).notNull(),
  type: text('type', { enum: ['A', 'AAAA', 'CNAME', 'MX', 'TXT'] }).notNull(),
  value: text('value').notNull(),
  ttl: integer('ttl').notNull().default(3600),
  createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
});

export const dnsRecordsRelations = relations(dnsRecords, ({ one }) => ({
  domain: one(domains, {
    fields: [dnsRecords.domainId],
    references: [domains.id],
  }),
}));
