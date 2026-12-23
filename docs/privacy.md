# <img src="images/logo.svg" height="28" alt=""> Privacy

What the site stores about visitors, and how the admin panel is protected.

[Home](../README.md) | [Admin guide](admin.md) | [Configuration](configuration.md) | [Deployment](deployment.md) | **Privacy**

## Visitors

The site counts visits by itself, with no analytics service.

<table>
  <tbody><tr><th width="28%" align="left">What</th><th width="2000" align="left">How</th></tr></tbody>
  <tbody><tr><td>Visitors</td><td>Once a day per person, from a hash of the IP address and browser. It is deleted on a later day, at the next visit or when you open the Overview</td></tr></tbody>
  <tbody><tr><td>Where they came from</td><td>The app, site or short link, stored as a daily total</td></tr></tbody>
  <tbody><tr><td>CV downloads</td><td>Once a day per person who presses the button, with the same kind of hash</td></tr></tbody>
  <tbody><tr><td>Project clicks</td><td>Once a day per person and project, with the same kind of hash</td></tr></tbody>
  <tbody><tr><td>Cookies</td><td>A short link leaves its name for 10 minutes. The theme a visitor picks is remembered</td></tr></tbody>
  <tbody><tr><td>Not counted</td><td>Bots, your own visits, pages closed within two seconds, and more than 50 visitors a day from one network</td></tr></tbody>
</table>

## Admin panel

<table>
  <tbody><tr><th width="28%" align="left">What</th><th width="2000" align="left">How</th></tr></tbody>
  <tbody><tr><td>Account</td><td>One account. The password is hashed with scrypt</td></tr></tbody>
  <tbody><tr><td>Session</td><td>An httpOnly cookie. The database only keeps its hash</td></tr></tbody>
  <tbody><tr><td>Wrong passwords</td><td>Five lock that address out for up to 15 minutes</td></tr></tbody>
  <tbody><tr><td>Pages</td><td>Never indexed or cached, and never shown inside another site</td></tr></tbody>
  <tbody><tr><td>Scripts</td><td>Only the site's own scripts run, on the website and in the admin panel</td></tr></tbody>
</table>

## Files and keys

<table>
  <tbody><tr><th width="28%" align="left">What</th><th width="2000" align="left">How</th></tr></tbody>
  <tbody><tr><td>Uploads</td><td>Type, size and content are checked on the server</td></tr></tbody>
  <tbody><tr><td>Uploaded SVGs</td><td>Served in a sandbox, without running scripts</td></tr></tbody>
  <tbody><tr><td>Leftover files</td><td>A replaced photo or CV is deleted right away. An icon you upload but never save is deleted on a restart, a day or more later</td></tr></tbody>
  <tbody><tr><td>Keys</td><td>Kept in environment variables, never in the repository. A Cal.com key added in the admin panel is stored encrypted in the database</td></tr></tbody>
</table>
