import { db } from './index';
import { domains, dnsRecords } from './schema';

async function seed() {
  console.log('Seeding database...');

  await db.insert(domains).values([
    { name: 'expenser.cz', status: 'active', type: 'primary', serial: '2026060703' },
    { name: 'iamtom.site', status: 'active', type: 'primary', serial: '2026060704' },
    { name: 'nodeflow.site', status: 'active', type: 'primary', serial: '2026021103' },
    { name: 'picolino.site', status: 'active', type: 'primary', serial: '2025122202' },
    { name: 'previweb.site', status: 'active', type: 'primary', serial: '2026021302' },
    { name: 'uparkustraznice.cz', status: 'active', type: 'primary', serial: '2026061102' },
  ]).onConflictDoNothing();

  const [exampleDomain] = await db.insert(domains).values({
    name: 'example.com',
    serial: '2026061301',
  }).onConflictDoNothing().returning();

  if (exampleDomain) {
    await db.insert(dnsRecords).values([
      { domainId: exampleDomain.id, type: 'A', value: '1.2.3.4', ttl: 3600 },
      { domainId: exampleDomain.id, type: 'AAAA', value: '2001:db8::1', ttl: 3600 },
      { domainId: exampleDomain.id, type: 'MX', value: 'mail.example.com', ttl: 3600 },
      { domainId: exampleDomain.id, type: 'TXT', value: 'v=spf1 include:_spf.example.com ~all', ttl: 3600 },
    ]);
  }

  console.log('Seed completed!');
}

seed().catch(console.error);
