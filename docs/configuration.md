# <img src="images/logo.svg" height="28" alt=""> Configuration

Settings are environment variables: in `.env` on your computer, or in the settings of your host. [`.env.example`](../.env.example) lists them all, ready to copy. A value with a `#` in it needs quotes, such as `ADMIN_PASSWORD='my#password'`, or the rest is left out.

[Home](../README.md) | [Admin guide](admin.md) | **Configuration** | [Deployment](deployment.md) | [Privacy](privacy.md)

## Needed to start

These are only read while no admin account exists. After that, change them in Settings.

<table>
  <tbody><tr><th width="28%" align="left">Variable</th><th width="20%" align="left">Default</th><th width="2000" align="left">What it is for</th></tr></tbody>
  <tbody><tr><td><code>ADMIN_EMAIL</code></td><td>None</td><td>The sign-in email</td></tr></tbody>
  <tbody><tr><td><code>ADMIN_PASSWORD</code></td><td>None</td><td>The sign-in password</td></tr></tbody>
</table>

## Database

<table>
  <tbody><tr><th width="28%" align="left">Variable</th><th width="20%" align="left">Default</th><th width="2000" align="left">What it is for</th></tr></tbody>
  <tbody><tr><td><code>DATABASE_URL</code></td><td><code>file:local.db</code></td><td>The database file, or a <code>libsql://</code> address for Turso</td></tr></tbody>
  <tbody><tr><td><code>DATABASE_AUTH_TOKEN</code></td><td>None</td><td>The token, only for Turso</td></tr></tbody>
</table>

## Optional services

<table>
  <tbody><tr><th width="28%" align="left">Variable</th><th width="20%" align="left">Default</th><th width="2000" align="left">What it is for</th></tr></tbody>
  <tbody><tr><td><code>GITHUB_USERNAME</code></td><td>Your GitHub link</td><td>The account to import projects from</td></tr></tbody>
  <tbody><tr><td><code>GITHUB_TOKEN</code></td><td>None</td><td>Raises the GitHub limit from 60 to 5,000 requests an hour</td></tr></tbody>
  <tbody><tr><td><code>SECRET_KEY</code></td><td>None</td><td>Locks the Cal.com key before it's stored. At least 16 characters</td></tr></tbody>
</table>

## When hosted

<table>
  <tbody><tr><th width="28%" align="left">Variable</th><th width="20%" align="left">Default</th><th width="2000" align="left">What it is for</th></tr></tbody>
  <tbody><tr><td><code>ORIGIN</code></td><td>None</td><td>The exact address you open the site at, such as <code>https://your-domain.com</code>. Sign-in is refused when it's wrong</td></tr></tbody>
  <tbody><tr><td><code>BODY_SIZE_LIMIT</code></td><td><code>512K</code></td><td>Set it to <code>11M</code> so CV uploads up to 10 MB fit</td></tr></tbody>
  <tbody><tr><td><code>PORT</code></td><td><code>3000</code></td><td>The port the site listens on</td></tr></tbody>
  <tbody><tr><td><code>ADDRESS_HEADER</code></td><td>None</td><td>Usually <code>X-Forwarded-For</code>, when the host puts a proxy in front</td></tr></tbody>
  <tbody><tr><td><code>XFF_DEPTH</code></td><td><code>1</code></td><td>The number of proxies</td></tr></tbody>
</table>

## Connect Cal.com

<table>
  <tbody>
  <tr>
    <td width="50.0%" align="center"><img src="images/cal-connect.png" width="100%" alt="Connect Cal.com window with a field for the API key"></td>
    <td width="50.0%" align="center"><img src="images/cal-change-key.png" width="100%" alt="Change API key window with a field for the new key"></td>
  </tr>
  </tbody>
  <tbody>
  <tr>
    <td align="center">Connect the first time</td>
    <td align="center">Change the key later</td>
  </tr>
  </tbody>
</table>

First set `SECRET_KEY`, once. This makes one:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Put it in `.env` as `SECRET_KEY=...` and restart the site. Then, in the admin panel:

1. Open *Get in touch* and press *Connect* under Availability.
2. Press *Create a key*. It opens *Settings > Developer > API keys* in Cal.com.
3. Paste the key and press *Connect*. The hours of your default schedule show right away.

Cal.com keys expire. When yours does, the card says *API key not accepted*: press *Edit > Change API key* and paste a new one. Visitors keep seeing the last hours in the meantime.

The key is tried before it's saved, stored encrypted, and never sent to the browser again. Only its last four characters show. Keep `SECRET_KEY` the same: when it changes, add the key again.

The home page reads the hours again about once an hour, and keeps the last ones when Cal.com can't be reached. Without a key, the site works the same, only without the hours.

## Commands

<table>
  <tbody><tr><th width="28%" align="left">Command</th><th width="2000" align="left">What it does</th></tr></tbody>
  <tbody><tr><td><code>npm run dev</code></td><td>Starts the site while you work on it. Add <code>-- --host</code> to open it on a phone on the same Wi-Fi</td></tr></tbody>
  <tbody><tr><td><code>npm run check</code></td><td>Checks the types</td></tr></tbody>
  <tbody><tr><td><code>npm run build</code></td><td>Builds the site for hosting</td></tr></tbody>
  <tbody><tr><td><code>npm start</code></td><td>Runs the built site, with the settings in <code>.env</code> when there is one. To try it on your own computer, set <code>ORIGIN</code> to the address you open, with <code>http://</code> and the port</td></tr></tbody>
  <tbody><tr><td><code>npm run reset-password</code></td><td>Sets a new admin password</td></tr></tbody>
</table>

## Reset the password

Run this in the project folder, on the machine that hosts the site:

```bash
npm run reset-password
```

It asks for a new password twice, at least 10 characters, and signs out every device. If sign-in says too many tries, restart the site or wait 15 minutes. To change the email too, add it at the end:

```bash
npm run reset-password -- --email you@example.com
```
