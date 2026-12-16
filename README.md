# Pebri Eriawan Portfolio

Personal portfolio website with its own admin panel, built with SvelteKit and TypeScript from the Figma design.

- **Website:** hero, tech stack, projects, find me on, contact. Light and dark mode, five accent colors, desktop and mobile.
- **Admin (`/admin`):** overview with stats, profile (photo crop, CV upload), projects (drag to reorder, import from GitHub), tech stack (search 2,000+ logos), social links and settings.

## Tech stack

| Part | Choice | Why |
| --- | --- | --- |
| Framework | SvelteKit 3 + Svelte 5 (runes) + TypeScript | Small bundles, built-in transitions and `animate:flip` |
| Server | `@sveltejs/adapter-node` | Runs on any Node host or VPS |
| Database | libSQL (`@libsql/client`) | A local SQLite file in development, [Turso](https://turso.tech) in production, same code |
| Uploads | Stored in the database (`files` table) | No separate storage service to set up |
| Icons | Iconify sets `logos` and `flat-color-icons`, rendered on the server | No icon requests from the browser |
| UI icons | Lucide | Same icons as the Figma design |
| Font | Geist Mono (Fontsource) | Self-hosted, no Google Fonts call |
| Auth | One admin, scrypt password hash, httpOnly session cookie | No third-party auth service |

## Requirements

- Node.js 22 or newer
- npm

## Install and run

```bash
git clone https://github.com/pebrieriawan/portfolio-website.git
cd portfolio-website
npm install
cp .env.example .env    # then set ADMIN_EMAIL and ADMIN_PASSWORD
npm run dev
```

- Website: http://localhost:5173
- Admin: http://localhost:5173/admin, sign in with `ADMIN_EMAIL` and `ADMIN_PASSWORD`

On first start the app creates the tables and fills them with starter content: the profile, six projects, twelve tech stack badges and three social links. Edit all of it in the admin.

> The starter project links point to `github.com/pebrieriawan/<name>`. Some of those repositories may not exist yet, so check each link in Admin > Projects.

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server with hot reload |
| `npm run check` | Type-check Svelte and TypeScript |
| `npm run build` | Production build into `build/` |
| `npm run preview` | Preview the production build |

## Configuration

All settings are environment variables. See [`.env.example`](.env.example).

| Variable | Required | Default | Notes |
| --- | --- | --- | --- |
| `DATABASE_URL` | No | `file:local.db` | `libsql://...` for Turso |
| `DATABASE_AUTH_TOKEN` | Turso only | | Turso database token |
| `ADMIN_EMAIL` | First start | | Creates the admin account |
| `ADMIN_PASSWORD` | First start | | Creates the admin account |
| `GITHUB_USERNAME` | No | GitHub social link | Whose public repos to import |
| `GITHUB_TOKEN` | No | | Raises the GitHub API limit |
| `ORIGIN` | Production | | Public URL, e.g. `https://pebri.dev` |
| `BODY_SIZE_LIMIT` | Production | `512K` | Set to `10M` so CV uploads fit |
| `PORT` | No | `3000` | Port for `node build` |

`ADMIN_EMAIL` and `ADMIN_PASSWORD` are only read when no admin exists yet. After that, change them in **Admin > Settings > Account**. Changing the password signs out every other device.

Never commit `.env` or `*.db` files. Both are in `.gitignore`.

## Project structure

```
src/
├── app.html                 # HTML shell, theme attributes filled in by hooks
├── hooks.server.ts          # Session check, admin guard, theme, security headers
├── lib/
│   ├── components/
│   │   ├── site/            # Website sections: Navbar, Hero, TechStack, Projects, FindMe, Contact, Footer
│   │   ├── admin/           # Admin parts: Sidebar, Topbar, ProjectForm, modals, pickers
│   │   ├── ui/              # Shared UI: Button, TextField, Modal, Card, Toggle, Toaster
│   │   └── icons/           # Brand icons Lucide doesn't have
│   ├── server/              # Server only: db, seed, auth, settings, projects, badges,
│   │                        # social, files, uploads, icons, stats, github
│   ├── styles/app.css       # Design tokens (colors, type, shadows) for light and dark
│   ├── types.ts             # Shared types
│   ├── sortable.svelte.ts   # Drag and keyboard reordering
│   ├── platforms.ts         # Social platforms and link checks
│   └── toast.svelte.ts      # Toast messages
└── routes/
    ├── (site)/              # The public home page
    ├── cv/                  # Download CV (counts downloads)
    ├── files/[id]/          # Uploaded photos, icons and the CV
    ├── sitemap.xml/
    └── admin/
        ├── login/  logout/
        ├── (app)/           # Overview, profile, projects, tech-stack, social-links, settings
        └── api/             # JSON endpoints used by the admin (reorder, delete, icons, GitHub)
```

## How things work

- **Theme.** Visitors get the default mode from Settings (Light, Dark or Match device). The theme button saves their choice in a cookie. The admin has its own theme cookie.
- **Stats.** The overview counts visitors once per day (hashed IP and browser, no cookies), project clicks and CV downloads. Bots and your own admin visits are not counted.
- **GitHub import.** Admin > Projects > Import from GitHub lists your public repositories through the GitHub REST API (no forks, archived or empty repos). Pick some and review each one before it's added. Already imported repos are marked.
- **Security.** Admin pages and APIs need a session. Five wrong passwords from one address in 15 minutes are blocked. Admin pages aren't indexed or framed, and uploaded SVGs are served in a sandbox.

## Deploy

The app is a plain Node server. Any host that runs Node 22 works (Railway, Render, Fly.io, a VPS).

1. Create a database. For Turso:
   ```bash
   turso db create portfolio
   turso db show portfolio --url        # DATABASE_URL
   turso db tokens create portfolio     # DATABASE_AUTH_TOKEN
   ```
   On a VPS with a disk you can keep `DATABASE_URL=file:/var/data/portfolio.db` instead.
2. Set the environment variables from the table above on the host.
3. Build and start:
   ```bash
   npm ci
   npm run build
   node build
   ```
4. Open `https://your-domain/admin`, sign in and change the password in Settings.

Serverless hosts that don't keep a disk (Vercel, Netlify) need Turso and a different adapter.

## Design

The design lives in Figma (website desktop and mobile, admin, light and dark, design system). The Figma image assets couldn't be downloaded, so the logos and project icons come from the same open-source icon sets (Iconify `logos` and `flat-color-icons`).

## License

Personal project. All rights reserved.
