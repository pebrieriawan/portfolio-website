# <img src="images/logo.svg" height="28" alt=""> Deployment

The site is a plain Node.js server, so any host that runs Node.js 22 works, such as Railway, Render, Fly.io or a VPS.

[Home](../README.md) | [Admin guide](admin.md) | [Configuration](configuration.md) | **Deployment** | [Privacy](privacy.md)

## 1. Choose where the data lives

<table>
  <tbody><tr><th width="28%" align="left">Host</th><th width="2000" align="left">Database</th></tr></tbody>
  <tbody><tr><td>With a disk</td><td>A file, such as <code>file:/var/data/portfolio.db</code>. Keep it outside the app folder so a new version does not replace it, and run only one instance</td></tr></tbody>
  <tbody><tr><td>Without a disk</td><td>A <a href="https://turso.tech">Turso</a> database</td></tr></tbody>
</table>

For Turso, these commands create the database and print its address and token:

```bash
turso db create portfolio
turso db show portfolio --url
turso db tokens create portfolio
```

## 2. Set the variables

<table>
  <tbody><tr><th width="28%" align="left">Variable</th><th width="2000" align="left">Value</th></tr></tbody>
  <tbody><tr><td><code>ADMIN_EMAIL</code></td><td>Your sign-in email</td></tr></tbody>
  <tbody><tr><td><code>ADMIN_PASSWORD</code></td><td>A strong password, only used for the first start</td></tr></tbody>
  <tbody><tr><td><code>DATABASE_URL</code></td><td>The file or the Turso address from step 1</td></tr></tbody>
  <tbody><tr><td><code>DATABASE_AUTH_TOKEN</code></td><td>The token, only for Turso</td></tr></tbody>
  <tbody><tr><td><code>ORIGIN</code></td><td>The public address, such as <code>https://your-domain.com</code></td></tr></tbody>
  <tbody><tr><td><code>BODY_SIZE_LIMIT</code></td><td><code>11M</code></td></tr></tbody>
  <tbody><tr><td><code>ADDRESS_HEADER</code></td><td><code>X-Forwarded-For</code>, when the host puts a proxy in front</td></tr></tbody>
  <tbody><tr><td><code>XFF_DEPTH</code></td><td>The number of proxies, usually <code>1</code></td></tr></tbody>
</table>

The rest are in [Configuration](configuration.md).

## 3. Build and start

```bash
npm ci
npm run build
node build
```

## 4. Sign in

Open `/admin` on your domain, sign in, and change the password in Settings.

Vercel and Netlify only run functions, so they need Turso and a different SvelteKit adapter.
