# <img src="images/logo.svg" height="28" alt=""> Privacy

What the site stores about visitors, and how the admin panel is protected.

[Home](../README.md) | [Admin guide](admin.md) | [Configuration](configuration.md) | [Deployment](deployment.md) | **Privacy**

## Visitors

The site counts visits by itself, with no analytics service.

<table>
  <tbody><tr><th width="28%" align="left">What</th><th width="2000" align="left">How</th></tr></tbody>
  <tbody><tr><td>Visitors</td><td>Once a day per person, from a hash of the IP address and browser that is only kept for that day</td></tr></tbody>
  <tbody><tr><td>Where they came from</td><td>The app, site or short link, stored as a daily total</td></tr></tbody>
  <tbody><tr><td>Project clicks</td><td>Once a day per person and project</td></tr></tbody>
  <tbody><tr><td>Cookies</td><td>A short link leaves its name for 10 minutes. The theme a visitor picks is remembered</td></tr></tbody>
  <tbody><tr><td>Not counted</td><td>Bots and your own visits</td></tr></tbody>
</table>

## Admin panel

<table>
  <tbody><tr><th width="28%" align="left">What</th><th width="2000" align="left">How</th></tr></tbody>
  <tbody><tr><td>Account</td><td>One account. The password is hashed with scrypt</td></tr></tbody>
  <tbody><tr><td>Session</td><td>An httpOnly cookie. The database only keeps its hash</td></tr></tbody>
  <tbody><tr><td>Wrong passwords</td><td>Five in 15 minutes lock that address out for a while</td></tr></tbody>
  <tbody><tr><td>Pages</td><td>Never indexed or cached, and never shown inside another site</td></tr></tbody>
</table>

## Files and keys

<table>
  <tbody><tr><th width="28%" align="left">What</th><th width="2000" align="left">How</th></tr></tbody>
  <tbody><tr><td>Uploads</td><td>Type and size are checked on the server, and PDFs by their content</td></tr></tbody>
  <tbody><tr><td>Uploaded SVGs</td><td>Served in a sandbox, without running scripts</td></tr></tbody>
  <tbody><tr><td>Keys and passwords</td><td>Kept in environment variables, never in the repository</td></tr></tbody>
</table>
