# polzinproductions.com

The website for Polzin Productions LLC. It's plain HTML and CSS, with nothing to install or build.

| Page | File |
|---|---|
| Front page, which is a closed curtain and a way in | `docs/index.html` |
| Every app | `docs/apps/` |
| EvenLoad | `docs/evenload/` |
| My Uncle's Gladiators, with its help and privacy pages | `docs/gladiators/` |
| The Interminable Tuesday, with its help and privacy pages | `docs/tuesday/` |
| The Minotaur's Gift Shop | `docs/minotaur/` |
| A Perfectly Good Volcano | `docs/volcano/` |
| Contact | `docs/contact/` |
| This website's privacy page | `docs/privacy/` |
| Page not found | `docs/404.html` |

EvenLoad's help, privacy policy, and terms are on its own site, evenloadapp.com.

## Look at it on your computer

```bash
python3 -m http.server 8000 -d docs
```

Then open http://localhost:8000. Opening the files directly doesn't work, because the links start from the top of the site.

## Change it

- Edit the HTML. The header and footer are the same on every page but the front one, so a change to one goes on all of them.
- Colors and type are in `docs/site.css`. Each app has its own colors there.
- The front page's curtain is in `docs/curtain.css`. It goes up when you go into the apps page, so that page uses the file too.
- A new app needs a page, a poster on `docs/apps/`, a link in the footer, and its name on the contact page. The number of games is in the footer, and in the descriptions at the top of the front page and the apps page. The apps page's description names them too.
- When you change the front page, make `docs/img/share.png` again. It's the picture people see when somebody shares a link, 1200 by 630.
- When a privacy page changes, change its date too.
- The app stores link to the games' help and privacy pages, so don't move them.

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

## Fonts

The fonts are in `docs/fonts`, under the SIL Open Font License (`docs/fonts/OFL.txt`).
