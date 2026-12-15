/*
 * Adds a sample customer organisation ("Northwind Logistics") with four members
 * and six tickets, so the "Your organization" page can be tried straight away.
 * It only adds; if the organisation already exists it does nothing.
 *
 *   npm run seed:demo
 */
import crypto from 'node:crypto';
import { MongoClient } from 'mongodb';

if (!process.env.MONGODB_URI) {
  console.error('MONGODB_URI is not set. Add it to .env.local.');
  process.exit(1);
}
const client = await new MongoClient(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 15000 }).connect();
const db = client.db();
const orgId = 'northwind-logistics';

/** Same format as lib/auth.ts: scrypt with a random salt. */
function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  return ['scrypt', salt.toString('base64url'), crypto.scryptSync(password, salt, 64).toString('base64url')].join('$');
}
const hoursAgo = (hours) => new Date(Date.now() - hours * 3600e3);
const note = (kind, authorName, hours, text) => ({ kind, authorName, text, at: hoursAgo(hours) });

try {
  if (await db.collection('orgs').findOne({ _id: orgId })) {
    console.log('The demo organisation already exists. Nothing was changed.');
  } else {
    const password = crypto.randomBytes(9).toString('base64url');
    await db.collection('orgs').insertOne({ _id: orgId, name: 'Northwind Logistics', plan: 'Enterprise', supportContact: 'Priya Shah', createdAt: new Date() });

    const people = ['Jordan Lee', 'Priya Shah', 'Marcus Chen', 'Ana Ruiz'].map((name) => ({
      _id: crypto.randomUUID(),
      name,
      email: name.split(' ')[0].toLowerCase() + '@northwind.example',
      role: 'customer',
      orgId,
      passwordHash: hashPassword(password),
      createdAt: new Date(),
    }));
    await db.collection('users').insertMany(people);
    const idOf = (name) => people.find((p) => p.name === name)._id;

    const ticket = (number, status, priority, title, requester, area, assignee, jobId, notes) => ({
      _id: crypto.randomUUID(),
      key: 'SUP-' + number,
      orgId,
      title,
      area,
      priority,
      status,
      requesterId: idOf(requester),
      requesterName: requester,
      assignee,
      jobId,
      jiraKey: '',
      createdAt: notes[0].at,
      updatedAt: notes[notes.length - 1].at,
      notes,
    });

    await db.collection('tickets').insertMany([
      ticket(231, 'new', 'High', 'Bill of lading dates parsed in wrong format (DD/MM vs MM/DD)', 'Marcus Chen', 'Report an extraction issue', '', 'job_9f2c1a', [
        note('customer', 'Marcus Chen', 0.6, 'Dates on EU carrier BOLs are being read as US format. Sample attached.'),
        note('customer', 'Priya Shah', 0.3, 'Affects the Rotterdam lane only. Holding those batches until fixed.'),
      ]),
      ticket(213, 'progress', 'Normal', 'Invoice totals extracted as null on multi-page PDFs', 'Jordan Lee', 'Report an extraction issue', 'Sam (Aidocbuilder)', 'job_7a11e0', [
        note('customer', 'Jordan Lee', 50, 'Totals come back null when the summary is on page 3 or later.'),
        note('agent', 'Sam · Support', 30, 'Reproduced. Enabling “Search all pages” for the total field should fix it — we are also patching the default template.'),
        note('customer', 'Jordan Lee', 28, 'Workaround applied to AP template; monitoring tomorrow’s batch.'),
        note('agent', 'Sam · Support', 2, 'Template patch scheduled for the next release. I’ll update this ticket when it ships.'),
      ]),
      ticket(190, 'progress', 'Urgent', 'Webhook deliveries failing with timeout to our ERP endpoint', 'Ana Ruiz', 'API or integration problem', 'Lee (Aidocbuilder)', '', [
        note('customer', 'Ana Ruiz', 70, 'Since the 9th, webhook calls time out after 10s. Our endpoint responds in ~3s.'),
        note('agent', 'Lee · Support', 56, 'We see TLS handshake delays from your side. Can you confirm whether a new firewall rule was added?'),
        note('customer', 'Ana Ruiz', 3, 'Asked IT about the proxy change on Nov 8.'),
      ]),
      ticket(177, 'waiting', 'Low', 'Add Japanese OCR support to receipts template', 'Jordan Lee', 'Request a feature', 'Product team', '', [
        note('customer', 'Jordan Lee', 150, 'Our Tokyo office needs receipts in Japanese processed.'),
        note('agent', 'Product team', 26, 'Thanks! Could you share 5–10 anonymised samples so we can evaluate accuracy?'),
      ]),
      ticket(102, 'resolved', 'High', '429 errors during batch upload via API', 'Ana Ruiz', 'API or integration problem', 'Lee (Aidocbuilder)', '', [
        note('customer', 'Ana Ruiz', 320, 'Getting rate limited when uploading 2,000 files.'),
        note('agent', 'Lee · Support', 296, 'Use the batch endpoint instead of single uploads; limits there are per batch, not per file.'),
        note('customer', 'Ana Ruiz', 220, 'Switched to batch — working. Closing.'),
      ]),
      ticket(160, 'resolved', 'Normal', 'Need to rotate SSO certificate', 'Priya Shah', 'Security or access request', 'Sam (Aidocbuilder)', '', [
        note('customer', 'Priya Shah', 390, 'Our IdP certificate expires Oct 31. How do we rotate without downtime?'),
        note('agent', 'Sam · Support', 386, 'Upload the new certificate as secondary under Admin › SSO, then promote it after your IdP switches.'),
      ]),
    ]);

    // New tickets continue after the highest sample number (SUP-231).
    await db.collection('counters').updateOne({ _id: 'ticket' }, { $max: { seq: 140 } }, { upsert: true });

    console.log('Added "Northwind Logistics" with 4 members and 6 tickets to "' + db.databaseName + '".');
    console.log('Sign in at /login as jordan@northwind.example (or priya@, marcus@, ana@northwind.example)');
    console.log('Password for all four: ' + password);
  }
} finally {
  await client.close();
}
