# تِبْيان / Tibyan, beta

A five-page marketing and booking site for an online Quran teacher. Arabic-first (RTL)
with a one-click English toggle. No build step, no framework, no dependencies.

**Live preview:** https://aboudat.github.io/tibyan/

Everything factual on the site comes from the teacher's own flyer: his photo, his four
lessons, his ijazah, his ten years of experience, his four assurances, and his WhatsApp
number.

---

## The design: "زجاج" (glass)

The brief was clarity and calm, expressed as transparency, so the site is literally
transparent. One luminous field is painted once on `body::before` and stays fixed; every
surface above it is frosted glass that lets that field show through. Nothing is a solid
slab, not the header, not the cards, not the dark panels.

- **Palette** is lifted from the flyer: deep green `#14523C`, manuscript gold `#C8A44D`,
  cream, plus the soft blue of his sweater as a cooling third note.
- **Depth** comes in three levels only: `.glass`, `.glass--soft`, `.glass--deep`.
- **Shadows** are wide, faint and green-tinted, so cards float rather than sit stamped on.
- **Motion** is slow: a 0.9s reveal on scroll, a 7s drift on the hero cards, a 1.9s line
  draw on the progress chart. Nothing snaps.
- **Width** grows in steps (1320 / 1420 / 1580 / 1720px) with the body type growing
  alongside it, so a 27-inch monitor is filled rather than mostly margin.

If `backdrop-filter` is unsupported, a `@supports not` block falls back to near-opaque
white so the site stays readable rather than washing out.

---

## Pages

| File | What it is |
|---|---|
| `index.html` | Home. Hero, clarity promises, meet-the-teacher video, the four lessons, why the Quran, how it works, progress over time, media, testimonials, parent messages, FAQ. |
| `services.html` | The four lessons in detail plus the full price table, session and monthly side by side, and the policy at `#policy`. |
| `library.html` | Free media. Working audio player with six recitations, plus twelve filterable lesson cards. |
| `booking.html` | Live price calculator, CliQ transfer details with copy buttons, a per-request reference code, WhatsApp hand-off. |
| `about.html` | His story and timeline at `#story`, what a connected sanad actually means, the method, who the lessons are for, and what he does not promise. |

### The WhatsApp dock

A single sticky CTA follows the reader down every page. It is injected by `initDock()` in
`app.js` rather than repeated in five files, so the number and the wording only ever live
in one place. It stays hidden until the hero has scrolled past, collapses to a disc on
phones, and hides itself on any page whose `<body>` carries `class="no-dock"`.

---

## Editing content

**Prices, contact, payment, progress figures and the video path all live in
`assets/js/config.js`.** The booking page reads every number from there, so nothing on it
can drift out of sync.

> The printed price table in `services.html` is plain HTML so it works with JS off and is
> indexable. If you change a number in `config.js`, search `services.html` for the old
> figure and change it there too.

**Text is bilingual and stored inline**, both languages side by side:

```html
<h2 data-ar="تعلَّم القرآن بإتقان" data-en="Learn the Quran, properly">تعلَّم القرآن بإتقان</h2>
```

Edit `data-ar` and `data-en` together and keep the visible text matching `data-ar` (Arabic
is what shows before JavaScript runs). Variants: `data-ar-html` for text containing markup,
`data-ar-ph` for placeholders, `data-ar-aria` for labels, and `data-only="ar"` / `"en"` to
show an element in one language only. The choice is remembered in `localStorage`.

---

## What still needs him

Every gap below shows a dashed placeholder on the live site naming the exact file or field
it is waiting for, so nothing reads as broken and nothing is invented to fill the space.

**The 20-second introduction video.** Save it as `assets/media/intro.mp4` (H.264 + AAC,
under about 10 MB) and the placeholder on the homepage and the about page disappears on its
own. Shot on a phone in natural light is fine. He introduces himself, says what he teaches,
and reads a few short verses.

**His story.** The timeline on `about.html#story` has two milestones filled from what is
documented and two marked "بانتظار التاريخ": when he began memorizing and who taught him,
and the year of his ijazah. The homepage carries a matching placeholder for the rest of the
story in his own words, and a second one for a two or three line quote about what the Quran
means to him.

**Parent screenshots.** Drop six images into `assets/img/parents/` named `p1-before.jpg`,
`p1-after.jpg`, `p2-before.jpg` and so on. Each frame probes for its file and fills itself
in when it appears. Mask the name, the phone number and the profile photo before uploading,
and get the sender's permission first. See `assets/img/parents/README.txt`.

**Real progress figures.** `growth` in `config.js` is illustrative. While `sample: true`
the homepage prints a notice in both languages saying so. Replace the numbers with records
from his own follow-up sheet, set `sample: false`, and the notice disappears. Keep all
three series in the same unit so they can honestly share one axis.

**His bank details.** `pay.cliqAlias`, `pay.holder`, `pay.bank` and `pay.iban` in
`config.js` are placeholders. His WhatsApp number is real and already wired everywhere.

**His prices.** The figures are a coherent, plausible structure built around the four
lessons, not quotes from him. He should confirm or replace them.

**His own recordings.** The audio is Husary's murattal from the open `mp3quran.net`
archive, re-encoded to mono 80 kbps and trimmed for the longer surahs. It is there to prove
the player works. Swap the `data-src` on each `.track` button in `index.html` and
`library.html`.

**His videos.** Lesson cards open a "not uploaded yet" panel while `data-video=""` is
empty. Put a YouTube ID in that attribute and the card works immediately.

**His teaching photos.** `mosque-arches.jpg`, `ceiling.jpg`, `children-quran.jpg` and
`startile.jpg` are Creative Commons Zero stand-ins used as lesson thumbnails. His portrait
(`instructor.jpg`, cropped from the flyer) and `flyer-source.jpg` are his own.

---

## Payments

Payment is a **CliQ transfer**, and the page is honest about it:

- There is no card form anywhere on this site, and the booking page says so out loud.
- The alias, mobile, account holder, bank and IBAN each get a copy button.
- Each visitor gets a random reference code (`TB-XXXXX`) for the transfer note.
- Submitting validates the inputs, then shows a confirmation with a WhatsApp button
  carrying the whole request as a pre-filled message.

**The form posts nowhere in this beta.** WhatsApp is what actually delivers the request.
To make the form send somewhere, point it at Formspree, Netlify Forms, or your own
endpoint from the `submit` handler in `assets/js/app.js`.

---

## Running it locally

Double-clicking `index.html` works for everything except the audio and video, which some
browsers block over `file://`. To see all of it, serve the folder:

```bash
npx serve -l 8752 .                 # node
python -m http.server 8752          # python
php -S 127.0.0.1:8752               # php
```

Then open http://127.0.0.1:8752 . Any static server will do; nothing needs building.

---

## Hosting

**Live now on GitHub Pages** at https://aboudat.github.io/tibyan/ , served from the `main`
branch of `aboudat/tibyan`. Push to `main` and the site rebuilds itself in a minute or two.

`robots.txt` currently carries `Disallow: /` so this beta stays out of search results while
the prices and bank details are provisional. Delete that file the day it goes live for real.

Other free options, all of which serve this folder as-is with no build step:

| Host | Free tier | Custom domain | Notes |
|---|---|---|---|
| **GitHub Pages** | 1 GB repo, 100 GB/month | yes, free HTTPS | in use; deploys on push |
| **Cloudflare Pages** | unlimited bandwidth | yes, free HTTPS | fastest globally, good for Gulf and Levant traffic |
| **Netlify** | 100 GB/month | yes, free HTTPS | drag the folder onto the dashboard, no git needed; also gives you Netlify Forms |
| **Vercel** | 100 GB/month | yes, free HTTPS | same drag-and-drop story |

When a real domain is bought, point it at whichever host is in use and set it in the repo's
Pages settings. Moving hosts later costs nothing; the whole site is twelve megabytes of
static files.

---

## What has been verified

Driven in a real Chromium browser end to end: both languages including the RTL/LTR flip,
the audio player, the library filters and video modal, the booking calculator across all
five lessons and five plans, form validation, the success state, deep links
(`booking.html?program=hifz&plan=pack16`), the sticky dock on all five pages in both
languages, the progress chart, the placeholder fallbacks for the missing video and
screenshots, a 2560px desktop, and mobile at 390px with no horizontal overflow.

The only console noise is a handful of expected 404s: each missing placeholder file is
probed for on load, which is exactly how the frames know to fill themselves in later.

---

## Known gaps

- The form has no backend; WhatsApp carries the request.
- Lesson videos are not wired to real IDs yet.
- No calendar or slot picker; scheduling is settled over WhatsApp.
- No analytics, no cookie banner, no sitemap.
