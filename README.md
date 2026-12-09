# WardenOS website — working files

Everything behind the WardenOS marketing site, for ClickBIT. Live design:
https://claude.ai/artifact/Y8dcgdeX8ziZ4P3ZtkhWZB

## What's in here

| Folder | What it is |
| --- | --- |
| `design/` | The seven pages and two shared parts, exactly as published. |
| `images/site/` | Every image the site uses, compressed (WebP). |
| `images/image-ids.json` | Which `/_blob/<id>` in the pages is which image file. |
| `images/web-console-full/` | Full-size screenshots of the web console (2× PNG, 54 screens). |
| `images/phone-app-full/` | Full-size screenshots of the phone app (3× PNG, light and dark). |
| `tools/` | Scripts to retake screenshots and to relink images to local files. |
| `TODO-before-launch.md` | Placeholders and claims to confirm before going live. |

## The pages

| File | Page |
| --- | --- |
| `Main.dc.html` | Home: hero rack, benefits, console screens, how it works, demos, **phone app**, guides, **Free vs Business pricing**, FAQ, plug-in finale |
| `Features.dc.html` | Every feature, Free / Free+ / Business tags, comparison table |
| `Guides.dc.html` | 34 how-to guides with steps, screenshots and a glossary |
| `Hardware.dc.html` | **New.** What box to buy or reuse, a sizer, ports, Wi‑Fi access points, VMs |
| `Install.dc.html` | Pick a setup (PC, VM, Debian), steps, first-hour checklist, troubleshooting |
| `Legal.dc.html` | **New.** Privacy policy (Australian Privacy Principles), terms, licence, security, contact |
| `Header.dc.html`, `Footer.dc.html` | Shared header and footer, imported by every page |
| `canvas.json` | Where each page sits on the design canvas |

## How the page files work

Each `.dc.html` is ordinary HTML with inline styles, plus a small template layer:

- `{{ name }}` inserts a value; values come from `renderVals()` in the script at the bottom of the file.
- `<sc-for list="{{ items }}" as="it">` repeats its contents for each item.
- `<sc-if value="{{ flag }}">` shows its contents only when the value is true.
- `<dc-import name="Header" current="home">` pulls in a shared part.
- Interactive parts (tabs, demos, the sizer) keep their state in `this.state` and re-render with `this.setState(...)`.

Most of the text lives in the data arrays inside each page's script — for example the guides in
`Guides.dc.html` (`const G = [...]`), the features in `Features.dc.html` (`const A = [...]`) and the
legal text in `Legal.dc.html`. Edit the words there.

For a developer rebuilding this as a real site, each page maps 1:1 to a route, and each data
array maps to a content file or CMS collection. The styles are inline, so the look carries
over by copying them.

## Images

Pages load images as `/_blob/<id>`. To get copies that load from `images/site/` instead, run:

```
python3 tools/relink-images.py
```

It writes `design-local/` next to `design/`. The design canvas itself still needs the `/_blob/` form.

## Retaking screenshots

All screenshots were taken from the real software running in demo (mock) mode:

1. Start the gateway in demo mode: `wardenosd -mock -state ./wstate` (sign in `admin` / `admin123`).
2. Web console: `python3 tools/capture-web-console.py <out-folder>` (needs Playwright).
3. Phone app: build the web version (`cd mobile && npx expo export --platform web --output-dir mweb`),
   run `tools/phone-app-proxy.py` (serves it on port 8090 and passes API calls to the gateway),
   then `phone-app-signin.py`, `phone-app-capture.py light|dark` and `phone-app-capture-extra.py`.
   The scripts have the working paths used here at the top — change them to yours.

For launch, retake them on a clean install so the demo names and the "demo" badge don't appear
(see the checklist).
