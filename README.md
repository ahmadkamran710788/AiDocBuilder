# AIDB Knowledge Base (Next.js)

The AIDocBuilder knowledge base and help centre:

- a **Knowledge Base** of guides, videos, PDFs, Markdown files, blog articles and links, organised by topic;
- **Your organization**, where each customer organisation signs in to submit support requests and follow them;
- an **admin panel** where staff write guides, upload library content, answer tickets and manage organisations.

Built with Next.js (App Router), MongoDB and Cloudinary.

## Run it

Requires Node 20 or newer, a MongoDB database and a Cloudinary account.

```bash
npm install
cp .env.example .env.local   # add MONGODB_URI, the Cloudinary keys and the sign-in values
npm run seed                 # first time only: loads the starter guides
npm run seed:demo            # optional: a sample organisation with members and tickets
npm run dev                  # http://localhost:3000
```

Production: `npm run build`, then `npm start`.

| Variable | What it does |
|---|---|
| `MONGODB_URI` | Database for all content, accounts, organisations and tickets. |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | File storage for pictures, videos and PDFs. |
| `SITE_URL` | Public address, used in the sitemap and link previews. Optional on Vercel. |
| `SESSION_SECRET` | Signs the session cookie. Generate with `openssl rand -hex 32`. Without it nobody can sign in. |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` | The first staff account, created as a reviewer on its first sign-in while there are no users. |

**One Cloudinary setting for PDFs.** Cloudinary blocks PDF delivery until you allow it: in the Cloudinary console open Settings → Security and tick "Allow delivery of PDF and ZIP files". Until then, saving a published PDF in the Library is refused with this instruction.

## Who can do what

| Role | Signs in at | Can |
|---|---|---|
| **Customer** | `/login` | See, submit and comment on the requests of their own organisation. Nothing else. |
| **Writer** (staff) | `/admin` | Write and submit guides, manage the Library, answer tickets. |
| **Reviewer** (staff) | `/admin` | Everything a writer can, plus publish guides, site settings, staff users, organisations and their members. |

**Separation between organisations.** A customer account belongs to exactly one organisation. Every ticket query filters on the organisation id taken from the signed-in account (never from the request), so a ticket of another organisation answers "does not exist". Customer sessions are refused by every `/api/admin/*` route and every `/admin` page.

## The site

**Knowledge Base (`/`)** — the home page from the design:

- large search that filters the library as you type, including text inside guides;
- library cards with format tabs (Guides, Video, Chat, Blog, PDF, Markdown, Links) and a topic filter;
- "Documentation by topic": one card per documentation.
- `/?format=video`, `/?topic=<doc-id>` and `/?q=<text>` open the page with that filter set.

**Guides** — `/<doc-id>` is one documentation with its own sidebar; `/<doc-id>/<page>` is a page; `/share` lists copyable links; `/<doc-id>/print` is the printable version.

**Library items** — `/library/<id>` shows one video, PDF, Markdown file or blog article.

**Every address can point inside the content**, which the search agent planned for phase 3 will use:

| Content | Address | Jump to |
|---|---|---|
| Guide, blog article, Markdown | `/<doc>/<page>`, `/library/<id>` | `#<heading-id>` |
| PDF | `/library/<id>` | `#page=<n>` |
| Video | `/library/<id>` | `?t=<seconds>` |

**Your organization (`/organization`)** — the tickets page from the design: status counters, search and filters, the request list, and the selected request with its comments. "Submit a ticket" opens the request form; "Export CSV" downloads the list as filtered.

## The admin panel (`/admin`)

- **Pages** — guides, in a visual editor: headings, numbered steps, lists, note and warning boxes, tables, and pictures that can be pasted, resized and positioned. Import from Word or Markdown. Draft → In review → Live, with only reviewers publishing.
- **Library** — add a video (upload or YouTube/Vimeo link), a PDF, a Markdown file, a blog article (same visual editor), a link or a chat. Each item gets a title, description, topic and a Published/Draft switch. Videos and PDFs go **straight from the browser to Cloudinary** with a short-lived signature from the server, so large files work on hosts that cap request sizes.
- **Tickets** — requests from every organisation: reply as support, set status, priority and assignee.
- **Organizations** (reviewers) — create an organisation and add or remove the people who can sign in for it.
- **Users** and **Site settings** (reviewers) — staff accounts; product version, home page texts and footer links.

## Where data lives

Nothing is stored on the server's disk, so the app runs on any Node host, including serverless ones.

**MongoDB** (collections in the database named in `MONGODB_URI`)

| Collection | Holds |
|---|---|
| `documentations` | One per documentation (topic): id, title, description, order. |
| `pages` | One per guide page, with two copies inside: `live` (what readers see) and `draft` (the working copy). |
| `resources` | Library items: format, topic, title, description, file address or text, status. |
| `orgs` | Customer organisations. |
| `users` | All accounts: staff (writer, reviewer) and customers (with their `orgId`). Passwords are scrypt hashes. |
| `tickets` | Support requests with their comments; each has the `orgId` that owns it. |
| `counters` | The running ticket number. |
| `media` | A record of each picture uploaded to Cloudinary. |
| `activity`, `feedback`, `settings` | Admin activity log, "Was this page helpful?" votes, site texts. |

**Cloudinary** holds the files: pictures under `aidocbuilder-docs/<doc-id>/`, library videos and PDFs under `aidocbuilder-docs/library/`.

## Code map

```
app/
  page.tsx                  Knowledge Base home
  [doc]/…                   guides: documentation, page, printable version
  library/[id]/page.tsx     one library item (video, PDF, Markdown, blog)
  organization/page.tsx     a customer's organisation and its tickets
  login/page.tsx            customer sign-in
  admin/                    Pages (editor), library/, tickets/, organizations/, login/
  api/tickets/…             customer ticket API (scoped to the signed-in organisation)
  api/admin/…               staff API: pages, docs, resources (+ sign), tickets, orgs, users, settings
components/
  kb/                       KbHeader, KbFooter, KnowledgeBase, HeroSearch, OverviewCard, Library,
                            ResourceCard, FormatThumb, TopicGrid, VideoPlayer, PdfViewer
  org/                      OrgBoard, StaffBoard, OrgHeader, StatusSummary, TicketFilters, TicketList,
                            TicketRow, TicketDetail, NoteItem, AddNoteForm, StaffControls,
                            SubmitTicketModal, MembersModal, useTickets (state and server calls)
  library-admin/            LibraryAdmin, ResourceTable, ResourceForm, FileDropzone, useDirectUpload
  admin/                    AdminTopBar, OrgsAdmin, OrgCard
  editor/                   the guide editor (Editor, PagesPanel, PageEditor, rich/, modals/, useEditor)
  layout/, docs/, search/, ui/, auth/   shared pieces of the reading pages
lib/
  db.ts                     MongoDB connection and collection types
  auth.ts                   accounts, roles, password hashing, sessions
  api.ts                    requireUser (staff), requireCustomer, error handling for API routes
  guard.ts                  staffPage: the same check for admin pages
  tickets.ts                tickets: customer functions (always by orgId) and staff functions
  ticket-options.ts         request types, priorities, statuses (safe to import in the browser)
  orgs.ts                   organisations
  resources.ts              library items and their validation
  library.ts                builds the home page's list of cards and topics
  cloudinary.ts             picture upload, upload signatures, own-file check
  content.ts                documentations, guide pages, drafts, publishing, settings
  render.ts                 Markdown / editor HTML to sanitised HTML
  importDocx.ts, search.ts, site.ts
scripts/seed.mjs            loads the starter guides
scripts/seed-demo.mjs       adds a sample organisation with members and tickets
```

## Not built yet

- **Phase 3:** the search agent over chunks and embeddings that finds a passage and opens the document at that place. The stable addresses and jump positions above are in place for it.
- **Jira Service Management sync.** Tickets live in MongoDB; each has an empty `jiraKey` field for a later sync.
- Self sign-up for organisations, password reset by email, and changing your own password. Staff replace an account to change its password.
- Email notifications when a ticket is answered.
- Redirects for pages that move, a branded link-preview image, analytics.
