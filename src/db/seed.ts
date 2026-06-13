import { db } from './index';
import { domains, dnsRecords } from './schema';
type DnsRecordSeed = {
  type: 'A' | 'AAAA' | 'CNAME' | 'MX' | 'TXT';
  value: string;
  ttl?: number;
};

type DomainSeed = {
  name: string;
  serial: string;
  status?: 'active' | 'inactive';
  type?: 'primary' | 'secondary';
  // Platnost = datum přidání z původního obrázku + 1 rok.
  expiresAt?: Date;
  records: DnsRecordSeed[];
};

const domainSeeds: DomainSeed[] = [
  {
    name: 'expenser.cz',
    serial: '2026060703',
    expiresAt: new Date('2027-06-07T20:21:00'), // přidáno 07.06.26 + 1 rok
    records: [
      { type: 'A', value: '185.199.108.153' },
      { type: 'AAAA', value: '2606:50c0:8000::153' },
      { type: 'CNAME', value: 'www.expenser.cz' },
      { type: 'MX', value: 'mail.expenser.cz' },
      { type: 'TXT', value: 'v=spf1 include:_spf.google.com ~all' },
    ],
  },
  {
    name: 'iamtom.site',
    serial: '2026060704',
    expiresAt: new Date('2027-06-07T20:21:00'), // přidáno 07.06.26 + 1 rok
    records: [
      { type: 'A', value: '76.76.21.21' },
      { type: 'CNAME', value: 'cname.vercel-dns.com' },
      { type: 'TXT', value: 'v=spf1 -all' },
    ],
  },
  {
    name: 'nodeflow.site',
    serial: '2026021103',
    expiresAt: new Date('2026-12-29T11:53:00'), // přidáno 29.12.25 + 1 rok
    records: [
      { type: 'A', value: '104.21.45.12' },
      { type: 'AAAA', value: '2606:4700:3035::ac43:8b2d' },
      { type: 'MX', value: 'mx1.nodeflow.site' },
      { type: 'TXT', value: 'v=spf1 include:mailgun.org ~all' },
    ],
  },
  {
    name: 'picolino.site',
    serial: '2025122202',
    expiresAt: new Date('2026-12-22T13:51:00'), // přidáno 22.12.25 + 1 rok
    records: [
      { type: 'A', value: '203.0.113.42' },
      { type: 'CNAME', value: 'picolino.site.cdn.cloudflare.net' },
      { type: 'TXT', value: 'google-site-verification=abc123picolino' },
    ],
  },
  {
    name: 'previweb.site',
    serial: '2026021302',
    expiresAt: new Date('2027-02-13T18:46:00'), // přidáno 13.02.26 + 1 rok
    records: [
      { type: 'A', value: '198.51.100.7' },
      { type: 'AAAA', value: '2001:db8:42::7' },
      { type: 'MX', value: 'aspmx.l.google.com' },
      { type: 'TXT', value: 'v=spf1 include:_spf.google.com ~all' },
    ],
  },
  {
    name: 'uparkustraznice.cz',
    serial: '2026061102',
    expiresAt: new Date('2027-06-11T18:05:00'), // přidáno 11.06.26 + 1 rok
    records: [
      { type: 'A', value: '81.2.194.10' },
      { type: 'CNAME', value: 'www.uparkustraznice.cz' },
      { type: 'MX', value: 'mail.uparkustraznice.cz' },
      { type: 'TXT', value: 'v=spf1 mx ~all' },
    ],
  },
];

async function seed() {
  console.log('Seeding database...');

  // Upsert domains.
  await db
    .insert(domains)
    .values(
      domainSeeds.map((d) => ({
        name: d.name,
        serial: d.serial,
        status: d.status ?? 'active',
        type: d.type ?? 'primary',
        expiresAt: d.expiresAt ?? null,
      })),
    )
    .onConflictDoNothing();

  // Resolve domain ids by name (works whether the row was just inserted or already existed).
  const allDomains = await db.select().from(domains);
  const idByName = new Map(allDomains.map((d) => [d.name, d.id]));

  // Insert DNS records for every seeded domain.
  const recordRows = domainSeeds.flatMap((d) => {
    const domainId = idByName.get(d.name);
    if (!domainId) return [];
    return d.records.map((r) => ({
      domainId,
      type: r.type,
      value: r.value,
      ttl: r.ttl ?? 3600,
    }));
  });

  if (recordRows.length > 0) {
    await db.insert(dnsRecords).values(recordRows);
  }

  console.log(`Seed completed! ${allDomains.length} domains, ${recordRows.length} DNS records.`);
}

seed().catch(console.error);