# تِبْيان / Tibyan، beta

A five-page marketing and booking site for an online Quran teacher. Arabic-first (RTL)
with a one-click English toggle. No build step, no framework, no dependencies.

Everything on the site comes from the teacher's own flyer: his photo, his four lessons,
his ijazah, his ten years of experience, his four assurances, and his WhatsApp number.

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
- **Motion** is slow, a 0.9s reveal on scroll, a 7s drift on the hero cards, nothing that
  snaps.

If `backdrop-filter` is unsupported, a `@supports not` block falls back to near-opaque
white so the site stays readable rather than washing out.

---

## Pages

| File | What it is |
|---|---|
| `index.html` | Home. Hero with his photo, three clarity promises, the four lessons, how it works, media, testimonials, FAQ. |
| `services.html` | The four lessons in detail plus the full price table, session and monthly side by side, and the policy at `#policy`. |
| `library.html` | Free media. Working audio player with six recitations, plus twelve filterable lesson cards. |
| `booking.html` | Live price calculator, CliQ transfer details with copy buttons, a per-request reference code, WhatsApp hand-off. |
| `about.html` | Who he is, what a connected sanad actually means, the method, who the lessons are for, and what he does not promise. |

---

## Editing content

**Prices, contact and payment details live in `assets/js/config.js`.** The booking page
reads every number from there, so nothing on it can drift out of sync.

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

**His name.** The flyer does not carry one, so the site refers to him as "المعلّم / the
teacher" throughout and never invents a name. Set `instructor.name` in `config.js` to
`{ ar: '...', en: '...' }` and every `.js-teacher` slot fills itself in.

**His bank details.** `pay.cliqAlias`, `pay.holder`, `pay.bank` and `pay.iban` in
`config.js` are placeholders. His WhatsApp number is real and already wired everywhere.

**His prices.** The figures are a coherent, plausible structure built around the four
lessons, not quotes from him. He should confirm or replace them.

**His own recordings.** The audio is Husary's murattal from the open `mp3quran.net`
archive, re-encoded to mono 80 kbps and trimmed to about three minutes for the longer
surahs. It is there to prove the player works. Swap the `data-src` on each `.track` button
in `index.html` and `library.html`.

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

## Running and deploying

Double-clicking `index.html` works for everything except the audio player, which some
browsers block over `file://`. To see it all:

```bash
npx http-server -p 8000        # or: python -m http.server 8000
```

To deploy, drag the folder onto Netlify or Cloudflare Pages. Nothing to build.

---

## What has been verified

Driven in a real Chromium browser end to end: both languages including the RTL/LTR flip,
the audio player, the library filters and video modal, the booking calculator across all
five lessons and five plans, form validation, the success state, deep links
(`booking.html?program=hifz&plan=pack16`), and mobile at 390px with no horizontal
overflow. No console errors on any page.

---

## Known gaps

- The form has no backend; WhatsApp carries the request.
- Lesson videos are not wired to real IDs yet.
- No calendar or slot picker; scheduling is settled over WhatsApp.
- No analytics, no cookie banner, no sitemap or `robots.txt`.
