# Pebri Eriawan Portfolio

My personal portfolio website, with its own admin panel to edit everything on it. Built with **SvelteKit** and **TypeScript**, it renders on the server and sends about 130 KB to load the home page, fonts included. One Node server and one database, uploads included, with no CMS and no third-party services.

<p align="center">
  <a href="https://svelte.dev/docs/kit"><img src="https://img.shields.io/badge/built%20with-SvelteKit-FF3E00?logo=svelte&logoColor=white" alt="Built with SvelteKit"></a>
  <a href="https://www.typescriptlang.org"><img src="https://img.shields.io/badge/language-TypeScript-3178C6?logo=typescript&logoColor=white" alt="Language: TypeScript"></a>
  <a href="https://nodejs.org"><img src="https://img.shields.io/badge/runs%20on-Node.js%2022-5FA04E?logo=nodedotjs&logoColor=white" alt="Runs on Node.js 22"></a>
  <a href="https://turso.tech"><img src="https://img.shields.io/badge/database-libSQL-4FF8D2?logo=turso&logoColor=black" alt="Database: libSQL"></a>
  <img src="https://img.shields.io/badge/theme-light%20%2B%20dark-18181B" alt="Theme: light and dark">
</p>

<table align="center">
  <tr>
    <td width="50%" align="center" valign="top"><img src="docs/images/home-desktop-light.png" width="400" alt="Home page on desktop in the light theme"><br><sub>Home on desktop - Light</sub></td>
    <td width="50%" align="center" valign="top"><img src="docs/images/home-desktop-dark.png" width="400" alt="Home page on desktop in the dark theme"><br><sub>Home on desktop - Dark</sub></td>
  </tr>
</table>

<p align="center">
  <br>
  <a href="#run-it-locally"><img src="https://img.shields.io/badge/Run%20it-locally-2F6FD0?style=for-the-badge" alt="Run it locally"></a>
  <a href="#azure-app-service"><img src="https://img.shields.io/badge/Deploy-Azure-0078D4?style=for-the-badge" alt="Deploy to Azure"></a>
</p>

## At a glance

- **Light.** About 130 KB over the wire for the home page: 35 KB of HTML, 58 KB of JavaScript, 7 KB of CSS and 30 KB of fonts, all compressed. Icons are drawn on the server, so they cost no extra requests.
- **Yours to edit.** Profile, projects, tech stack, social links, theme and sections all change from `/admin`, with no redeploy.
- **Light and dark.** Visitors get Light, Dark or Match device, and can switch with one button.
- **Simple to host.** One Node server and one database file, or a free Turso database. Pushes to `main` deploy to Azure on their own.

## Website

One page with the profile, projects, tech stack and contact links. Desktop is at the top. On a phone the page gets its own layout, and the section links move into a menu.

<table align="center">
  <tr>
    <td width="50%" align="center" valign="top"><img src="docs/images/home-mobile-light.png" width="200" alt="Home page on a phone in the light theme"><br><sub>Home on a phone - Light</sub></td>
    <td width="50%" align="center" valign="top"><img src="docs/images/home-mobile-dark.png" width="200" alt="Home page on a phone in the dark theme"><br><sub>Home on a phone - Dark</sub></td>
  </tr>
</table>

<table align="center">
  <tr>
    <td width="50%" align="center" valign="top"><img src="docs/images/mobile-menu-light.png" width="200" alt="Mobile menu in the light theme"><br><sub>Menu on a phone - Light</sub></td>
    <td width="50%" align="center" valign="top"><img src="docs/images/mobile-menu-dark.png" width="200" alt="Mobile menu in the dark theme"><br><sub>Menu on a phone - Dark</sub></td>
  </tr>
</table>

## Admin panel

Everything on the website changes from `/admin`, with no redeploy. Here is each page, in the order of the menu.

### Sign in

**One admin account.** Five wrong passwords from one address in 15 minutes lock it out for a while. If you forget the password, see [Forgot the password](#forgot-the-password).

<table align="center">
  <tr>
    <td width="50%" align="center" valign="top"><img src="docs/images/admin-login.png" width="400" alt="Admin sign-in page with email and password in the light theme"><br><sub>Sign in - Light</sub></td>
    <td width="50%" align="center" valign="top"><img src="docs/images/admin-login-dark.png" width="400" alt="Admin sign-in page with email and password in the dark theme"><br><sub>Sign in - Dark</sub></td>
  </tr>
</table>

### Overview

**Where things stand.** Visitors and CV downloads over the last 7 days, 30 days or 12 months, where visits came from, and how many projects, badges and links are on the site.

**Tracking links.** *Get link* on Top sources gives you the main link and short links like `/cv` or `/wa`, each with a QR code. Visits from Instagram, TikTok, LinkedIn, Facebook, X, Threads, YouTube and GitHub are recognized on the main link, and other sites by name. Short links are for places that hide where visitors come from, like WhatsApp, your CV and job sites. Visits with no sign of where they came from count as Direct. The CV download itself is at `/cv.pdf`.

<table align="center">
  <tr>
    <td width="50%" align="center" valign="top"><img src="docs/images/admin-overview.png" width="400" alt="Admin overview with visitors, CV downloads, counts, recent projects and quick actions in the light theme"><br><sub>Overview - Light</sub></td>
    <td width="50%" align="center" valign="top"><img src="docs/images/admin-overview-dark.png" width="400" alt="Admin overview with visitors, CV downloads, counts, recent projects and quick actions in the dark theme"><br><sub>Overview - Dark</sub></td>
  </tr>
</table>

### Profile and CV

**Crop the photo right there.** Upload a photo, then crop and zoom it in the admin. Upload your CV as a PDF, and the **Download CV** button shows once there's one.

<table align="center">
  <tr>
    <td width="50%" align="center" valign="top"><img src="docs/images/admin-profile.png" width="400" alt="Profile page with the photo, the CV file and the basic info fields in the light theme"><br><sub>Profile and CV - Light</sub></td>
    <td width="50%" align="center" valign="top"><img src="docs/images/admin-profile-dark.png" width="400" alt="Profile page with the photo, the CV file and the basic info fields in the dark theme"><br><sub>Profile and CV - Dark</sub></td>
  </tr>
</table>

### Projects

**Reorder with a drag.** Add, edit, hide or delete projects, and drag them into the order they show on the home page. Each card on the site goes straight to its GitHub repository.

<table align="center">
  <tr>
    <td width="50%" align="center" valign="top"><img src="docs/images/admin-projects.png" width="400" alt="Admin Projects list with drag handles, icons, titles, Shown or Hidden status, dates, and edit and delete buttons in the light theme"><br><sub>Projects - Light</sub></td>
    <td width="50%" align="center" valign="top"><img src="docs/images/admin-projects-dark.png" width="400" alt="Admin Projects list with drag handles, icons, titles, Shown or Hidden status, dates, and edit and delete buttons in the dark theme"><br><sub>Projects - Dark</sub></td>
  </tr>
</table>

### Edit project

**A title, a link and an icon.** Pick an icon from 300+ color icons, or upload your own SVG, PNG, JPG or WebP. Turn off *Show on site* to keep a project as a draft.

<table align="center">
  <tr>
    <td width="50%" align="center" valign="top"><img src="docs/images/admin-edit-project.png" width="400" alt="Edit project form with title, GitHub link and short description, an Icon card and a Publish card in the light theme"><br><sub>Edit project - Light</sub></td>
    <td width="50%" align="center" valign="top"><img src="docs/images/admin-edit-project-dark.png" width="400" alt="Edit project form with title, GitHub link and short description, an Icon card and a Publish card in the dark theme"><br><sub>Edit project - Dark</sub></td>
  </tr>
</table>

### Import from GitHub

**Your repos, one click away.** Lists your public repositories through the GitHub REST API, without forks, archived or empty repos. Pick a few and review each one before it's added. Repos you already imported are marked.

<table align="center">
  <tr>
    <td width="50%" align="center" valign="top"><img src="docs/images/admin-import.png" width="400" alt="Import from GitHub dialog listing public repositories with language and last update in the light theme"><br><sub>Import from GitHub - Light</sub></td>
    <td width="50%" align="center" valign="top"><img src="docs/images/admin-import-dark.png" width="400" alt="Import from GitHub dialog listing public repositories with language and last update in the dark theme"><br><sub>Import from GitHub - Dark</sub></td>
  </tr>
</table>

### Tech stack

**Search, don't draw.** Search 2,000+ brand logos by name and add them as badges, then drag them into order. All-black logos follow the text color, so they stay readable in dark mode.

<table align="center">
  <tr>
    <td width="50%" align="center" valign="top"><img src="docs/images/admin-tech-stack.png" width="400" alt="Tech stack page with logo badges, a logo search field and a preview in the light theme"><br><sub>Tech stack - Light</sub></td>
    <td width="50%" align="center" valign="top"><img src="docs/images/admin-tech-stack-dark.png" width="400" alt="Tech stack page with logo badges, a logo search field and a preview in the dark theme"><br><sub>Tech stack - Dark</sub></td>
  </tr>
</table>

### Social links

**Type the link, get the button.** Pick a platform from the list or add a custom link, and change it later with the pencil. The link is checked when you save, the same link can't be added twice, and there is one Email link, also used by the *Send email* and *Get in touch* buttons. Logo changes and the *Show* switch save on their own.

<table align="center">
  <tr>
    <td width="50%" align="center" valign="top"><img src="docs/images/admin-social-links.png" width="400" alt="Social links table with logo, label, link and a Show switch for each link in the light theme"><br><sub>Social links - Light</sub></td>
    <td width="50%" align="center" valign="top"><img src="docs/images/admin-social-links-dark.png" width="400" alt="Social links table with logo, label, link and a Show switch for each link in the dark theme"><br><sub>Social links - Dark</sub></td>
  </tr>
</table>

### Settings

**Your site, your colors.** Site title and description, the header (logo text, show or hide the logo and menu links), the footer (copyright and note, each can be hidden), sign-in email and password, the default theme, one of five accent colors or your own from the color picker, and which sections show on the home page. Dates and the visits chart follow the time zone of the device you open the admin on.

<table align="center">
  <tr>
    <td width="50%" align="center" valign="top"><img src="docs/images/admin-settings.png" width="400" alt="Settings page with the Site, Header and footer, Account, Theme and Sections cards in the light theme"><br><sub>Settings - Light</sub></td>
    <td width="50%" align="center" valign="top"><img src="docs/images/admin-settings-dark.png" width="400" alt="Settings page with the Site, Header and footer, Account, Theme and Sections cards in the dark theme"><br><sub>Settings - Dark</sub></td>
  </tr>
</table>

## Design highlights

- **Calm motion.** Svelte's own transitions, and `animate:flip` for lists, short and eased. *Reduce motion* in the system settings turns them off.
- **Same tokens as Figma.** Colors, type, spacing and shadows come from the Figma design system, with a light and a dark value for each.
- **One font, self-hosted.** Geist Mono from Fontsource, and the browser only downloads the subsets a page uses.
- **Server rendered.** Pages arrive as finished HTML, so the site reads fine before any JavaScript loads.
- **Keyboard friendly.** Drag lists also move with the arrow keys, and modals keep focus and close with Escape.
- **Ready for search.** Title, description, Open Graph, JSON-LD, `sitemap.xml` and `robots.txt` are built from your settings.

## Security and privacy

- **One admin, no third party.** Passwords are hashed with scrypt. The session is an httpOnly cookie, and only its hash is stored.
- **Slows down guessing.** Five wrong passwords from one address in 15 minutes lock that address out for a while.
- **Admin stays private.** Every admin page and API needs a session. Admin pages are never indexed or cached, and no page can be shown inside another site.
- **Visitor counts without tracking.** A visitor is counted once per day from a hash of the IP and browser, kept for that day only, together with the app, site or short link they came from. A short link leaves only its own name in a cookie for 10 minutes. No analytics service. Bots and your own visits aren't counted.
- **Safe uploads.** File types and sizes are checked on the server, PDFs by their content, and uploaded SVGs are served in a sandbox.
- **No secrets in the repo.** Settings come from environment variables; see [`.env.example`](.env.example).

## Run it locally

1. Install Node.js 22 or newer, then:
   ```bash
   git clone https://github.com/pebrieriawan/portfolio-website.git
   cd portfolio-website
   npm install
   cp .env.example .env
   ```
2. Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env`.
3. Start it with `npm run dev`. The website is at http://localhost:5173 and the admin at http://localhost:5173/admin.

On first start the app creates its tables and fills them with starter content: the profile, six projects, twelve tech stack badges and three social links. The starter project links point to `github.com/pebrieriawan/<name>`, so check each one in **Admin > Projects**.

Useful commands:

- `npm run check` type-checks Svelte and TypeScript.
- `npm run build` makes the production build in `build/`, and `node build` runs it.
- `npm run preview` previews the production build.
- `npm run reset-password` sets a new admin password. See [Forgot the password](#forgot-the-password).

## Configuration

Everything is set with environment variables. See [`.env.example`](.env.example).

| Variable | Required | Default | Notes |
| --- | --- | --- | --- |
| `DATABASE_URL` | No | `file:local.db` | `libsql://...` for Turso |
| `DATABASE_AUTH_TOKEN` | Turso only | | Turso database token |
| `ADMIN_EMAIL` | First start | | Creates the admin account |
| `ADMIN_PASSWORD` | First start | | Creates the admin account |
| `GITHUB_USERNAME` | No | GitHub social link | Whose public repos to import |
| `GITHUB_TOKEN` | No | | Raises the GitHub API limit from 60 to 5,000 an hour |
| `ORIGIN` | Production | | Public URL, e.g. `https://your-domain.com` |
| `BODY_SIZE_LIMIT` | Production | `512K` | Set to `10M` so CV uploads fit |
| `PORT` | No | `3000` | Port for `node build` |
| `ADDRESS_HEADER` | Behind a proxy | | `X-Forwarded-For` on Azure, so visitor counts and sign-in limits see the real address |
| `XFF_DEPTH` | Behind a proxy | | `1` on Azure |

`ADMIN_EMAIL` and `ADMIN_PASSWORD` are only read when no admin exists yet. After that, change them in **Admin > Settings > Account**. Changing the password signs out every other device.

## Forgot the password

Run this on the machine that hosts the site, in the project folder:

```bash
npm run reset-password
```

It shows the admin email, asks for a new password twice (at least 10 characters, hidden as you type), saves it and signs out every device. To change the sign-in email too, add it: `npm run reset-password -- --email you@example.com`.

The command uses the same database as the site (`DATABASE_URL` from the environment or `.env`). Only someone with access to the server can run it, so it can't be used from the website.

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
│   ├── styles/app.css       # Design tokens for light and dark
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
        └── api/             # JSON endpoints for the admin (reorder, delete, icons, GitHub)
```

## Deploy

### Azure App Service

Every push to `main` builds the site, type-checks it and deploys it to Azure with [GitHub Actions](.github/workflows/deploy-azure.yml). Set it up once:

1. **Create the app.** In the [Azure portal](https://portal.azure.com), choose *Create a resource*, then *Web App*:
   - *Publish:* Code. *Runtime stack:* Node 22 LTS. *Operating system:* Linux.
   - *Pricing plan:* Free F1 is enough to try it. A paid plan such as Basic B1 keeps the site awake and lets you add your own domain.
2. **Set the startup command.** In the app, open *Settings > Configuration > General settings*. Set *Startup Command* to `node build`, turn on *SCM Basic Auth Publishing Credentials*, and save.
3. **Add the settings.** In *Settings > Environment variables*, add:

   | Name | Value |
   | --- | --- |
   | `ADMIN_EMAIL` | Your sign-in email |
   | `ADMIN_PASSWORD` | A strong password, only used for the first start |
   | `DATABASE_URL` | `file:/home/data/portfolio.db` (kept across deploys), or a Turso URL |
   | `DATABASE_AUTH_TOKEN` | Only for Turso |
   | `ORIGIN` | `https://<app-name>.azurewebsites.net`, or your own domain |
   | `BODY_SIZE_LIMIT` | `10M` |
   | `ADDRESS_HEADER` | `X-Forwarded-For` |
   | `XFF_DEPTH` | `1` |
   | `SCM_DO_BUILD_DURING_DEPLOYMENT` | `false` (the workflow already builds it) |
   | `GITHUB_TOKEN` | Optional |

   A database file on `/home` only works with one instance, so keep the app at one instance, or use Turso.
4. **Connect GitHub.** On the app's *Overview*, choose *Download publish profile*. In this GitHub repository, open *Settings > Secrets and variables > Actions*:
   - On the *Secrets* tab, add `AZURE_WEBAPP_PUBLISH_PROFILE` and paste the whole file.
   - On the *Variables* tab, add `AZURE_WEBAPP_NAME` with the app name.
5. **Deploy.** Push to `main`, or open *Actions > Deploy to Azure > Run workflow*. Then open `/admin`, sign in, and change the password in Settings.

To reset the password on Azure, open the app's *Development Tools > SSH* and run:

```bash
cd /home/site/wwwroot
DATABASE_URL=file:/home/data/portfolio.db node scripts/reset-password.mjs
```

Use the same `DATABASE_URL` as in the app settings. With Turso, also put `DATABASE_AUTH_TOKEN=...` in front.

### Any other Node host

The app is a plain Node server, so any host that runs Node 22 works: Railway, Render, Fly.io or a VPS.

1. Create a database. For Turso:
   ```bash
   turso db create portfolio
   turso db show portfolio --url        # DATABASE_URL
   turso db tokens create portfolio     # DATABASE_AUTH_TOKEN
   ```
   On a host with a disk you can keep `DATABASE_URL=file:/var/data/portfolio.db` instead.
2. Set the environment variables from the table above on the host.
3. Build and start:
   ```bash
   npm ci
   npm run build
   node build
   ```
4. Open `https://your-domain.com/admin`, sign in and change the password in Settings.

Hosts without a disk (Vercel, Netlify) need Turso and a different SvelteKit adapter.

## License

Personal project. All rights reserved.

---

<p align="center"><sub>Made in Bali, Indonesia. Screenshots are from the Figma design.<br>Logos from Iconify (<code>logos</code>, <code>flat-color-icons</code>) and icons from Lucide, under their own licenses.</sub></p>
