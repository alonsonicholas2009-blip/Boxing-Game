# Putting Jawbreaker Boxing online

This folder is the whole website. Upload all of the files together (not just index.html).

## Easiest: Netlify Drop (free, about 1 minute)
1. Go to https://app.netlify.com/drop
2. Drag this whole folder onto the page.
3. You get a link right away, something like `random-name-123.netlify.app`.
4. Make a free account to keep the site and rename it, for example `jawbreakerboxing.netlify.app`.

## GitHub Pages (free, good if you'll keep updating)
1. Make a new public repository on GitHub, for example `jawbreaker`.
2. Upload every file in this folder to it.
3. Go to Settings → Pages, set the source to the `main` branch and the root folder, then save.
4. Your site will be at `yourname.github.io/jawbreaker` within a few minutes.

## itch.io (free, built for indie games, people can find it there)
1. Zip this folder, so that index.html is at the top level of the zip.
2. Create a new project, set "Kind of project" to HTML, and upload the zip.
3. Tick "This file will be played in the browser" and set the size to 960 × 540. Turn on the fullscreen button and the "Mobile friendly" option, set to landscape.

## Your own domain name (optional)
Buy one (for example jawbreakerboxing.com, about $10–15 a year) from a domain registrar. Then add it under Netlify's "Domain settings" or GitHub Pages' "Custom domain" setting. Both give you free HTTPS.

## On phones
Open the site, then:
- iPhone: tap Share, then Add to Home Screen.
- Android: tap ⋮, then Install app (or Add to Home screen).

It then opens full-screen like an app, and works offline after the first visit. You need HTTPS for this, and all three hosts above provide it.

## Updating the game later
Replace index.html with the new version. Then change `jawbreaker-v1` to `jawbreaker-v2` (and so on) at the top of sw.js, so phones that installed it fetch the new version.

## Saves
Careers, rosters and the Hall of Fame are saved in each player's own browser. They aren't shared between devices or between your Claude link and the new site. To move a roster, use the export and import buttons in the roster editor.
