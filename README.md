# polzinproductions.com

The website for Polzin Productions LLC. It's plain HTML and CSS, with nothing to install or build.

| Page | File |
|---|---|
| Front page, which is EvenLoad | `docs/index.html` |
| The games, all on one page | `docs/games/` |
| My Uncle's Gladiators, with its help and privacy pages | `docs/gladiators/` |
| The Interminable Tuesday, with its help and privacy pages | `docs/tuesday/` |
| Minotower | `docs/minotaur/` |
| Henchmen Wanted | `docs/volcano/` |
| Contact | `docs/contact/` |
| EvenLoad's privacy policy | `docs/evenload/privacy/` |
| Every privacy policy in one list, and this website's own | `docs/privacy/` |
| Page not found | `docs/404.html` |

EvenLoad is the main thing, so it's the front page. The games are one click away.

EvenLoad has its own site too, evenloadapp.com, with its help, privacy policy, and terms. The privacy policy here is a copy of that one, so don't edit it here. A [daily job](https://github.com/mdpolzin/polzinproductions/actions/workflows/evenload-privacy.yml) copies it over early each morning if it has changed, and publishes it. To do it right away, press **Run workflow** on that page, or run this and push:

```bash
node evenload-privacy.mjs
```

- Until evenloadapp.com is up, the policy comes from EvenLoad's test site. Once it's up, the job uses it by itself. Then take the test site's address out of `evenload-privacy.mjs` and delete this line.
- If a copy fails, the page stays as it was and GitHub emails the owner.
- GitHub turns the job off when nothing in this repo has changed for 60 days. To turn it back on, press **Enable workflow** on the job's page, linked above.

## Look at it on your computer

```bash
python3 -m http.server 8000 -d docs
```

Then open http://localhost:8000. Opening the files directly doesn't work, because the links start from the top of the site.

## Change it

- Edit the HTML. The header and footer are the same on every page, so a change to one goes on all of them.
- Colors and type are in `docs/site.css`. The games' pages are marked `class="show"`, which gives them the theater curtain, and each game has its own colors.
- A new game needs a page, a poster on `docs/games/`, its name in that page's two descriptions, and its name on the contact page.
- When you change the front page, make `docs/img/share.png` again. It's the picture people see when somebody shares a link, 1200 by 630. The games' pages use `docs/img/share-games.png`.
- When a privacy page changes, change its date too. EvenLoad's brings its own date.
- A new app needs a privacy policy of its own, and a link to it on `docs/privacy/`.
- The app stores link to the privacy pages and the games' help pages, so don't move them.

Then check it (this needs Node 22 or newer):

```bash
node check.mjs
```

It finds broken links, missing images, images nothing uses, unfinished text, and headers or footers that don't match. `node check.mjs --live` also tries the links to other websites.

## Publish it

GitHub Pages publishes the `docs` folder of `main`, so a push to `main` is what puts a change on the site.

To set that up:

1. In the repository's Settings, under Pages, choose "Deploy from a branch", then `main` and `/docs`.
2. The custom domain is `polzinproductions.com`. It's in `docs/CNAME`.
3. Where the domain's registered (Porkbun), delete the two records whose answer is `uixie.porkbun.com`, which show the parked page. Then point `polzinproductions.com` at GitHub with four A records: 185.199.108.153, 185.199.109.153, 185.199.110.153, and 185.199.111.153. Point `www` at `mdpolzin.github.io` with a CNAME record. Leave the MX and TXT records alone, because email uses them.
4. When GitHub has the certificate, turn on "Enforce HTTPS".

The website's privacy page says GitHub hosts it. If that changes, change the page.

## The Google Play developer page

The pictures for the company's page on Google Play are in `google-play`. They aren't part of the website. Upload them in Play Console on the [developer page settings](https://play.google.com/console/developers/account/public-details), once the first app is published.

| | Now, with the games | When EvenLoad ships |
|---|---|---|
| Icon | `google-play/icon.png` | The same one |
| Header | `google-play/header.png` | `google-play/header-evenload.png` |
| Promotional text | My Uncle’s Gladiators, The Interminable Tuesday, and soon EvenLoad. | Chores, dates, lists and manuals for the whole household, with everyone carrying their share. |

## Fonts

The fonts are in `docs/fonts`, under the SIL Open Font License (`docs/fonts/OFL.txt`).
