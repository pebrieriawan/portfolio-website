# <img src="docs/images/logo.svg" height="28" alt=""> Portfolio Website

A personal site on one page: an intro, a tech stack, projects and a way to book a call. Everything on it is edited from its own admin panel, so changing a project or the CV never means touching the code.

<p align="center">
  <img src="https://img.shields.io/badge/built%20with-Svelte-FF3E00?logo=svelte&logoColor=white" alt="Svelte">
  <img src="https://img.shields.io/badge/language-TypeScript-3178C6?logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/styles-CSS-663399?logo=css&logoColor=white" alt="CSS">
  <img src="https://img.shields.io/badge/runs%20on-Node.js%2022-5FA04E?logo=nodedotjs&logoColor=white" alt="Node.js 22">
  <img src="https://img.shields.io/badge/database-SQLite-0F80CC?logo=sqlite&logoColor=white" alt="SQLite">
</p>

<table>
  <tbody>
  <tr>
    <td width="75.1%" align="center"><img src="docs/images/home-desktop.png" width="100%" alt="Home page on a computer"></td>
    <td width="24.9%" align="center"><img src="docs/images/home-phone.png" width="100%" alt="Home page on a phone"></td>
  </tr>
  </tbody>
  <tbody>
  <tr>
    <td align="center">Desktop</td>
    <td align="center">Phone</td>
  </tr>
  </tbody>
</table>

## The website

The page reads from top to bottom: who you are, the tools you use, what you have built, where to find you, and when you're free for a call. Visitors can send an email or download the CV right from the intro, and switch between light and dark. On a phone, the sections move into a menu.

## The admin panel

This is where the page is kept up to date. It opens on an overview of who visits and what they look at. John Doe and the numbers in the pictures are made up.

<table>
  <tbody>
  <tr>
    <td width="100.0%" align="center"><img src="docs/images/overview.png" width="100%" alt="Overview with the visitors chart, top sources and top projects"></td>
  </tr>
  </tbody>
  <tbody>
  <tr>
    <td align="center">Overview</td>
  </tr>
  </tbody>
</table>

From the menu on the left you can:

- Change the photo, intro, email and CV
- Add projects by hand or import them from GitHub, then drag them into order
- Search 2,300 brand logos for the tech stack
- Make short links with QR codes for places like WhatsApp, LINE or Indeed, and see how many visits each one brings
- Set the days and times for calls, in step with Cal.com
- Pick the accent color or mix your own, and choose the theme and which sections show

<table>
  <tbody>
  <tr>
    <td width="33.3%" align="center"><img src="docs/images/short-links.png" width="100%" alt="Get link window with short links and a QR code"></td>
    <td width="33.3%" align="center"><img src="docs/images/logo-search.png" width="100%" alt="Add badge window with logo search results"></td>
    <td width="33.3%" align="center"><img src="docs/images/cal-hours.png" width="100%" alt="Edit availability window with days and times"></td>
  </tr>
  </tbody>
  <tbody>
  <tr>
    <td align="center">Short links</td>
    <td align="center">Logo search</td>
    <td align="center">Cal.com hours</td>
  </tr>
  </tbody>
</table>

## Made for phones too

The whole admin panel works on a phone, down to the smallest screens, so a typo can be fixed from anywhere.

<table>
  <tbody>
  <tr>
    <td width="33.3%" align="center"><img src="docs/images/phone-overview.png" width="100%" alt="Overview on a phone"></td>
    <td width="33.3%" align="center"><img src="docs/images/phone-projects.png" width="100%" alt="Projects on a phone"></td>
    <td width="33.3%" align="center"><img src="docs/images/phone-edit-project.png" width="100%" alt="Edit project on a phone"></td>
  </tr>
  </tbody>
  <tbody>
  <tr>
    <td align="center">Overview</td>
    <td align="center">Projects</td>
    <td align="center">Edit project</td>
  </tr>
  </tbody>
</table>

## Run it

Needs Node.js 22.17 or newer (22 or 24).

```bash
git clone https://github.com/your-username/your-repository.git
cd your-repository
npm install
cp .env.example .env
```

1. Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env`. They create the admin account on the first start.
2. Start it with `npm run dev` and open the address shown in the terminal. The database is created, and the site shows placeholder text.
3. Add `/admin` to the address, sign in, and add your own content. Each section appears on the site once it has something in it.

To put it online, see [Deployment](docs/deployment.md). To show your free hours from Cal.com, see [Connect Cal.com](docs/configuration.md#connect-calcom).

## Under the hood

<table>
  <tbody><tr><th width="28%" align="left">Part</th><th width="2000" align="left">How it works</th></tr></tbody>
  <tbody><tr><td>Website and admin</td><td>One SvelteKit app, rendered on the server</td></tr></tbody>
  <tbody><tr><td>Data</td><td>One SQLite file with everything in it, uploads included. Turso works too</td></tr></tbody>
  <tbody><tr><td>Sign-in</td><td>One account, a hashed password, and a lock after five wrong tries</td></tr></tbody>
  <tbody><tr><td>Visitor counts</td><td>Counted by the site itself, with no analytics service</td></tr></tbody>
</table>

## Guides

<table>
  <tbody><tr><th width="28%" align="left">Guide</th><th width="2000" align="left">What it covers</th></tr></tbody>
  <tbody><tr><td><a href="docs/admin.md">Admin guide</a></td><td>What every admin page does, and what to do when something goes wrong</td></tr></tbody>
  <tbody><tr><td><a href="docs/configuration.md">Configuration</a></td><td>All settings, connecting Cal.com, commands and the password</td></tr></tbody>
  <tbody><tr><td><a href="docs/deployment.md">Deployment</a></td><td>Putting the site online, updates and backups</td></tr></tbody>
  <tbody><tr><td><a href="docs/privacy.md">Privacy</a></td><td>What is stored, and how it is protected</td></tr></tbody>
</table>

## License

All rights reserved. Logos from [Iconify](https://iconify.design) and icons from [Lucide](https://lucide.dev), under their own licenses.
