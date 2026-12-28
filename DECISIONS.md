# sky (round 3, take A): decisions

> The sections down to "Blocked" describe the round-3 sky take as first built. **"Final: refinements"** at the end describes
> what `redesign3/final` changed on top of it. Where the two disagree (the desktop panel, the veil, the animated grain),
> the final section wins.

## Thesis and layout
A caption written in the corner of a photograph. The home page is the hiker photo, full bleed and left alone. Top-left, in
the open sky, sit the name (Newsreader, about 34px at 1440, weight 380), the one line in italic, and a short vertical list
of tiny lowercase links: writing, now, places, work, vaisi, then a small gap, then linkedin and meet. "now" carries its
date in italic ("now  nov 15", with a title "Updated November 15, 2026"). Nothing else is on the page. It is one screen
with no scroll at every size checked.

- **Type:** one face, Newsreader (Google Fonts, variable, with optical sizes). The name gets the display cut and the 13–14px
  links get the caption cut automatically. Hierarchy comes from size and italic only. There is one ink (`#121a18`),
  because on a mid-tone sky any lighter "muted" ink drops below 4.5:1. The current page in the nav is shown in italic.
- **Inner pages:** the photo recedes.
  - At 960px and wider, a sky-tinted reading panel (`rgba(226,229,219,.9)` plus a 24px backdrop blur) runs down the left
    at `clamp(30rem, 47vw, 43rem)`. The photo stays sharp to the right, and the hiker is never under the panel.
  - Below 960px, the photo becomes a 38svh band framed on the hiker. The name and the same tiny links sit in the band's
    sky, so each inner page opens like a small copy of the home. The solid panel starts under the band.
- **Where things went:**
  - The intro paragraph and Jason-ing (a small square photo; click it for another) are at the top of /blog.
  - Debate (with photos and a lightbox) and Eagle Scout are under "Also" on /experience.
  - The globe is on /places, with /map kept as an alias.
- **Borrowed from hearth (read-only):** the lightbox with focus trap, WorkRow, `dates.js`, and the structure of the
  places page.
- **Palette:** the base's palettes and switcher are not mounted. sky has one palette, taken from the photo. Its tokens
  are on `:root[data-theme]` in `src/index.css`.

## Contrast (measured, with numbers)
`scripts/measure-sky.js`: run `(await import('/scripts/measure-sky.js')).measure()` in the console. It redraws the
`<img>` exactly as cropped (cover plus the computed object-position) and composites the veil from its computed geometry
and stops. It pushes every pixel darker by the grain's worst step (noise 0.3, overlay, 16%). It then takes the WCAG ratio
of the text colour against every pixel under every text run. Panel text is bounded by compositing the panel over the
darkest photo pixel under it (the blur is ignored).

**The veil.** Without it, the tall crop's sky is too dark. At 390x844 the worst runs were 3.08 (min) and 3.49 (p5). The
veil is a soft oval of haze, `radial-gradient(closest-side, rgba(217,221,206,.38), .30 at 55%, 0)`, behind the caption
and behind the band's head on mobile. It reads as light in the corner, not as a box.

| Viewport | Crop | Min (worst pixel) | p5 | Median of the lowest run |
| --- | --- | --- | --- | --- |
| 390x844 home | tall-1140 | 4.67 ("Jason Chin", large text) | 5.48 | 5.83 |
| 390x844 /now band head | tall | 5.07 | 5.32 | 5.73 |
| 768x1024 home | tall | 5.31 | 5.69 | 6.06 |
| 768x1024 inner band head | tall | 5.86 | 6.09 | 6.38 |
| 844x390 home (phone sideways) | wide-1310 | 5.31 | 5.55 | 5.95 |
| 1280x720 home | wide-1310 | 5.97 | 6.31 | 6.62 |
| 1440x900 home | wide-1920 | 5.69 | 6.17 | 6.43 |
| 1920x1080 home | wide-1920 | 5.75 | 6.13 | 6.40 |
| Desktop panel (1440x900, 1024x768), worst case | | ≥ 5.96 | | |

Solid tokens on the mobile panel (`#e2e5db`): ink 13.9, text 12.9, muted 6.5, link 8.4, accent 7.9, accent-2 7.5. On
the surface tint everything is higher. Lightbox text is 12.4.

## Background positioning
`object-fit: cover` with `object-position` set to the hiker's own spot: `62% 76%` in the wide crop, `61% 71%` in the tall
one (`<picture>`, tall below a 4:5 aspect). Cover only crops, and object-position pins that image point to the same
fraction of the box, so the hiker lands at exactly (62%, 76%) or (61%, 71%) of the screen at every size. Measured with
`hiker()`:

| Viewport | Hiker on screen (px) | Crop | Scale | Covered? |
| --- | --- | --- | --- | --- |
| 1440x900 | 893, 684 | wide-1920 | 1.0 | no |
| 1280x720 | 794, 547 | wide-1310 | 1.0 | no |
| 1920x1080 | 1190, 821 | wide-1920 | 1.0 | no |
| 390x844 | 238, 599 | tall-1140 | 1.44 | no |
| 768x1024 | 468, 727 | tall | | no |
| 844x390 | 523, 296 | wide | | no |

Scale 1.0 means native or downsampled pixels. At 390 the tall copy is shown at 1.44x for a DPR-2 screen. It is never
scaled up into mush.

- The inner band on mobile uses `60% 80%`. That puts the hiker at about (61%, 24%) of the viewport, near the band's
  ridge (390x844: 238, 204).
- The desktop panel at 1024x768 ends at x 481, and the hiker is at x 626.
- Short, wide screens (≤560px tall, landscape) set the links in a line, so they never reach the scree.

## Grain
A 200px tile of SVG `feTurbulence` fractal noise (greyscale), `mix-blend-mode: overlay`, opacity 0.16, inside the
backdrop and under all text. It jumps between 8 offsets every 0.1s (stepped, never sliding), which reads as projected
film. It is static under `prefers-reduced-motion`. It gives the upscaled 1920 copy back its texture. The one deliberate
moment of motion is the photo fading in over 0.7s, followed by the caption.

## Open questions for Jason
1. Do you want a word for the intro ("about")? Right now it lives at the top of writing, which is reachable only by
   "writing".
2. Is the veil acceptable? It is the only change to the photo. Without it, the phone home measures 3.1:1.
3. Should the external links be marked (an arrow or italic), or are the words enough?
4. Should the inner panel be on the left, as now, or would you prefer the band layout on desktop too?

## Known weaknesses
- The links have no underline at rest (hover and focus only). This is fine in a nav list, but it is quiet by design.
- The desktop inner panel's right half is just photo. On very wide screens that is a lot of empty sky.
- Post bodies keep their own inline styles: the dark chart image and the tilted figures in "Losing" don't fully match
  the calm panel.
- `/now/bonus` works, but the current Now entry has no bonus, so nothing opens.
- The grain animates over the whole viewport. It is cheap (transform only), but not tested on a slow phone.
- The in-app pane was mostly hidden, so CSS transitions were throttled. Screenshots were taken with transitions off,
  and the measurements don't depend on them.

## Blocked
Nothing was blocked in the sky take. For the final pass, see "Blocked (final)" below.

---

# Final: refinements (`redesign3/final`)

Jason has seen round 3 and said "I like the look so far!". So this pass keeps sky's look and works through the
R3_CRITIQUE fix list, plus its grafts: edge's band-top inner pages and reading rhythm, and margin's opaque reading
surface. The home is still the photo with the name, one line and the plain lowercase links in the open sky, the hiker
and the ridge uncovered, one screen, no scroll.

## What changed and why

| # | Critique item | Change |
| --- | --- | --- |
| 1 | The veil reads as a blotch | **Desktop and every wide crop: no veil at all.** The ink was deepened a step (`#121a18` to `#0b1210`, still tinted to the photo's green) so the bare left sky clears 4.5:1 on its worst pixel. **Portrait (tall crop):** the veil now hugs the caption (2-3rem past the text, not 8-9rem) at 0.22/0.16 alpha (was 0.38/0.30). That alone was not enough (390x844 measured 3.49), so I took the critique's fallback: on portrait screens the caption moves **down into the lighter haze just above where the ridge meets the left edge** (`bottom: calc(39% + 2.75rem)`), and the links run in two lines. Raw contrast for the ink there is 4.8-5.9:1, against 3-4:1 at the top. It now reads as a caption written above the hiker. |
| 2 | Name and links too timid | Name `clamp(2rem, 1.4rem + 1.6vw, 3rem)` (43px at 1440, 48px at 1920), line 1.2rem, home links 1rem at 1.6 line-height. Top-left as before. |
| 3 | No resting link affordance | Every nav link has a 1px underline at 35% ink, 0.2em offset, going to full ink on hover and focus. |
| 4 | The frosted desktop half-panel | Gone, `backdrop-filter` and all. **One layout at every width:** the photo is a band across the top (`clamp(10rem, 26vh, 16rem)`; phones `clamp(12.5rem, 30svh, 15rem)` to make room for two lines of links). Its offset is computed in CSS so the hiker stands about two-thirds down the band at any width: `object-position: 62% clamp(band - 66.67vw, 0.66*band - 50.67vw, 0)` (tall crop: `150vw` / `106.5vw`). Measured: 0.63 at 1440 and 1920, 0.66 at 390, 0.60 at 768. The name and links sit in the band's sky at the home caption's left edge. It is still the same `<img>` as the home, so moving between pages never reloads the photo. |
| 5 | Reading rhythm (edge graft) + opaque surface (margin graft) | The sheet is opaque `#e2e5db`, no alpha and no blur. One centred column, `min(38rem, 100%)`, with a 1.1875rem body at 1.6, titles `clamp(1.875rem, ..., 2.25rem)` with `text-wrap: balance`, and italic meta (post dates, list meta). Newsreader throughout. |
| 6 | Mobile nav wrap orphaned "linkedin meet" | On phones, and on any portrait screen, the links are on two lines on purpose: `writing now places work vaisi`, then `linkedin meet`, left-aligned, in both the band head and the phone home. On landscape and desktop they stay on one row. |
| 7 | Grey flash while the photo loads | The page and the photo's box are the sampled sky `#7f8b80` from the first byte (inline `<style>` in `index.html`, and `theme-color`). The home caption now waits for the photo: it fades in only once `data-ready` is set, on `load` or `error`, or after a 2.5s fallback so words never stay hidden on a slow line. Ink on the bare placeholder is 5.33:1. |
| 8 | Loud figures in posts | Post photos sit flat and straight inside the measure: no tilt, no cream mat, no drop shadow, and a 1px `#c9ccbf` border. The overlapping tilted clusters in "Losing" become plain side-by-side pairs, and captions drop below a photo when there's no room beside it. The blue "Policy Summary" chart gets the same hairline border with square corners. `Frame` and the cluster wrappers in `blogPosts.jsx` got class names (`post-frame`, `post-cluster`) so the CSS can do this without rewriting the posts. |
| 9 | Grain animates at 10 steps a second | The grain is static: the same SVG noise tile at 0.16 overlay, with no animation. The only motion left is the photo's fade-in, then the caption's. |
| 10 | Re-verify | See "Verification" below. |

Smaller things:
- `scripts/measure-sky.js` now reads the band head (`.band-head`), understands the band's pixel-length object-position, and drops
  the old panel branch, since the sheet is opaque and checked by tokens. `hiker()` reports `inBand`, how far down the band he stands.
- The old "panel" vocabulary is gone from the code (`.panel` became `.band-head`, `.sheet` and `.column`).

## Contrast (final), with numbers
Method as before. `(await import('/scripts/measure-sky.js')).measure()` redraws the photo exactly as cropped, composites
any veil, and darkens every pixel by the grain's worst step. It then takes the WCAG ratio of the ink against **every
pixel under every text run**. "Min" is the single worst pixel, and "p5" is the value that 95% of the pixels behind the
text beat.

| Viewport | Page | Crop | Veil | Worst run | Min | p5 |
| --- | --- | --- | --- | --- | --- | --- |
| 390x844 | home | tall-1140 | 0.22 hug | vaisi | **4.52** | 4.77 |
| 768x1024 | home | tall-1140 | 0.22 hug | vaisi | **5.07** | 5.50 |
| 844x390 | home | wide | none | meet | **4.54** | 4.76 |
| 1280x720 | home | wide-1920 | none | Jason Chin | **4.65** | 5.13 |
| 1440x900 | home | wide-1920 | none | Jason Chin | **4.59** | 5.00 |
| 1920x1080 | home | wide-1920 | none | Jason Chin | **4.71** | 5.17 |
| 2560x1080 | home | wide-1920 | none | Jason Chin | **5.04** | 5.52 |
| 390x844 | band head (/now) | tall | none | vaisi | **4.66** | 4.81 |
| 768x1024 | band head (/experience) | tall | none | vaisi | **5.22** | 5.52 |
| 1440x900 | band head (/blog) | wide | none | linkedin | **5.41** | 5.64 |
| 1920x1080 | band head (/now) | wide | none | meet | **5.65** | 5.85 |

Every run of text on the photo is at least 4.5:1 on its worst pixel at every viewport, including the name, which as
large text would only need 3:1.

On the sheet (`#e2e5db`, opaque): ink 14.86, text 12.90, link 8.44, muted 6.50. Muted on the surface tint (`#ebede5`)
is 7.01. Ink on the loading placeholder (`#7f8b80`) is 5.33.

Two fixes the numbers forced:
- At 768x1024 the one-row band head reached the darker teal on the right ("meet" 4.47), so the head stacks on every
  portrait screen, not only below 40rem.
- On phones, the link gaps went from 0.95rem to 0.8rem so "vaisi" clears the darker right side (4.48 to 4.66 in the band,
  4.47 to 4.52 on the home).

## Verification
- `npm run build` passes.
- I checked in the in-app browser, in my own tab, at 1440x900, 1920x1080, 768x1024 and 390x844, plus 1280x720, 844x390 and
  2560x1080 for the home. At each of the four main sizes I walked every route: `/`, `/blog`, three listed posts,
  `/blog/alice` (opens, and is not in the list), `/now`, `/now/bonus`, `/places`, `/map`, `/experience`, `/vaisi` and a 404.
  - No console errors on any route.
  - No horizontal overflow on any route.
  - The home's scroll height equals the viewport (no scroll) at every size.
  - The hiker is never within 12px of any text.
  - Footnote anchors resolve.
- The server is stopped and the tab is closed.

## Open questions for Jason
1. **Phone home placement.** On portrait screens the caption now sits low, just above the ridge, instead of in the top
   corner. That was the only way to pass 4.5:1 without a visible veil. Do you like it as "a caption above the hiker", or
   would you rather have it back in the corner with a slightly stronger haze?
2. **The name's size.** It's a step up (43px at 1440). Is that confident enough, or do you want it bigger still, like
   edge's title card?
3. **The band height on desktop** is about a quarter of the screen. Is that enough photo on inner pages, or would you
   want a taller band on posts?
4. **Grain.** It's now completely still. Do you want a very slow shimmer (about 3 steps a second) instead?
5. **"about".** The intro paragraph still lives at the top of writing. Should it get an eighth word?

## Known issues
- In the hidden in-app pane, transitions are throttled, so several captures show the band mid-fade, as flat sky. That's
  the placeholder working, not a crop bug. Once loaded, the ridge and hiker are in the band at every size.
- The home caption at 1440x900 ends at about 45% of the height, not the top third. The seven stacked 1rem links need
  that room, and the ridge is far below it.
- Two figure rows in "Losing" (the shoes/mayor pair and the Bores signs) wrap into stacked rows at the 38rem measure.
  They're calm, but not the side-by-side composition the post originally had.
- The 8px MF DOOM link inside one caption in "Losing" is left as Jason wrote it (tiny on purpose).
- `npm install` had to run with `--ignore-scripts`: esbuild's postinstall crashed in this sandbox (exit 0xC0000142). The
  win32 binary package installs on its own, and dev and build both work.

## Blocked (final)
Nothing was blocked. The esbuild postinstall crash above was worked around, not denied.

## Variant: the two-people photo (`redesign3/final-2ppl`)
Jason asked for a version over `background_screen saver_NOLS_2ppl_cropped.jpg` (1375x917).
- **Source:** it is a mirrored, colour-graded crop of `NOLS_I_THINK_I_CAN.JPG` at native resolution (matches the mirrored scan at (988, 229), 1378x919, NCC 0.991).
- **Wide copies:** his file as-is (1375, plus 800 and an upscaled 1920).
- **Phone copy:** a taller portrait crop (933x1400, plus 1170) cut from the scan around the standing hiker, with his grade learned from the matching crop. See `scripts/make-2ppl-bg.py`; the files are in `public/bg4/`.
- **Positions:** the standing hiker is at (84%, 61%) wide and (58%, 58%) tall. The seated person is at the bottom-left of the wide crop; on inner pages the left-hung sheet covers them, which keeps the hiker on the right in view.
- **Colour:** the sky is a bright mint, so `--sky` (the loading colour) became #a9cbb0, and the haze sheet is tinted to match (rgba(200,222,206,0.9), #c8dece).
- **Contrast (worst pixel / p5), measured with `scripts/measure-sky.js`:**

  | Viewport | Worst pixel | p5 |
  |---|---|---|
  | 1440x900 | 7.7 | 8.9 |
  | 768x1024 | 6.17 | 7.04 |
  | 390x844 | 4.77 | 5.79 |

  The phone veil is gone.
- **Phone caption:** it moved back to the top of the sky (`top: clamp(3rem, 12svh, 6.5rem)`). The low placement was only needed for the old photo's dark upper sky, and here it sat on top of the standing hiker.
- **Dimmed a touch (Jason: "a bit too bright").**
  - Every bg4 copy is baked 12% darker (`DIM = 0.88` in `scripts/make-2ppl-bg.py`), and the URLs carry `?v=2` so browsers fetch the new files.
  - The loading colour is now #94b29b, and the haze sheet rgba(184,204,190,0.9) (--bg #b8ccbe).
  - Zoom stays off. The storage keys moved to `jc-look-v3` / `jc-zoom-v2`, so an earlier stored 10% or other look doesn't override the defaults (haze, no zoom).
  - The phone home caption moved down to `top: clamp(9rem, 25svh, 14rem)`, into the lighter mid sky; it still ends ~90px above the standing hiker.
  - Inner pages' name and links get the faint haze veil on phones and portrait screens, where they sit in the tall crop's darkest teal.
  - **Contrast after dimming (worst pixel):**

    | Page | Viewport | Worst pixel | Note |
    |---|---|---|---|
    | Home | 1440 | 5.78 | |
    | Home | 768 | 4.61 | |
    | Home | 360 / 390 / 430 | 4.52–4.56 | |
    | Inner | 1440 | 5.12 | |
    | Inner | 768 | 4.80 | |
    | Inner | 390 | 4.83 (links); 4.09 (the 26px+ name, large text, needs 3:1) | |
    | Haze sheet text | | 5.7 or better | on any part of the photo behind it |
- **Links are a different colour from text (Jason: "so one can easily tell").**
  - **Colours:** every link on a reading surface is terracotta #7a2c12 (from the Japandi palette; hover #4f1b08), clearly a different hue from the green-black text. Links over the photo (the home caption's links, and the inner pages' name and links) are the same family deepened, #4a1702, because only a very dark colour holds 4.5:1 on the mid-tone sky. Blog-list titles, which were ink, now use the link colour too. The dev-only looks match: scree uses deep teal #1f5a5c and dusk uses peach #f0b48a.
  - **Contrast on the sheet:** links 5.05:1 or better on any part of the photo behind the haze. Text stays 9.3+.
  - **Over the photo:** the faint haze (veil) is back behind the home caption and the inner header, tinted mint for this sky. Home measures 5.59 (1440), 5.10 (768), 4.75 (390).
  - **Inner pages, wide screens:** the header measures 5.28 (links) and 4.79 (the large name).
  - **Inner pages, phones and portrait tablets:** the header sits at the top of the tall crop, its darkest teal, where the veil can't lift a strip that wide. There the name and links sit on a full-width strip of the mint haze at 82%: rust links compute to 6.7:1 or better over the darkest pixel (rgb 35 83 85). measure-sky.js doesn't model this strip, so its numbers there under-report.
  - **Softened (Jason: "slightly less different color-wise"):** the sheet link is now muted clay-brown #663c2c (hover #3f2419), 4.94:1 on the darkest haze blend. Over the photo it is #3e1f12 (hover #24120a), about 5.9:1 on the left sky and 7.1:1 under the phone strip. Links are still a distinct warm brown against the green-black text, just quieter.
- **"about me" page (Jason).**
  - The bio (`profile.intro`) and Jason-ing moved from the top of Writing to a new **About me** page at `/about` (alias `/me`). It comes first in the nav: about me, now, involvements, writing · linkedin, substack, meet. Writing now opens straight onto the posts.
  - **Phone layout:** with the longer nav, the page links wrap after "involvements" so they stay in the lighter left sky. Short portrait screens (≤740px tall) get a slightly higher, slightly smaller caption so it stays above the ridge.
  - **Contrast (worst pixel):**

    | Viewport | Worst pixel |
    |---|---|
    | 1440 | 5.67 |
    | 768 | 5.30 |
    | 390 | 5.12 |
    | 375x667 | 4.76 |
    | 360x640 | 4.51 |

  - **Links softened:** clay-brown #663c2c on the sheet, #3e1f12 over the photo.
- **Ported Jason's trail content changes** (from `redesign2/final-trail`, 739f05b..a6b0ca6 plus his uncommitted tweaks), adapted to this layout:
  - **Writing list:** each post's date sits right after its title ("Passed  Oct 7"), with no summaries or tags underneath.
  - **Jason-ing** (on About me) is the trail reel:
    - the photo, then "Jason-ing", a slot reel of the -ing words, and ← spin →
    - tapping the photo or "spin" runs one shuffled ~2s decelerating pass, and the photo changes on landing; ←/→ (buttons or keys) slide one word in ~420ms
    - it auto-spins once ~1s after load; the first spin lands on an opener, then every word lands once before any repeat
    - tapping the word opens the list of all 27
    - the canvassing clip is a muted looping video
    - the figure grew to 11rem (15rem under the bio on phones) to fit the reel
  - **Involvements:**
    - intro "A little more detailed than LinkedIn."
    - the highlighted roles only; then "other things I've done" (the debate with its photos and links, Eagle Scout, and every non-highlighted role), open by default on this page, with a "hide other things · LinkedIn" foot
    - it replaces the "Show all 13" toggle and the "Also" section
  - **Eagle Scout** reads "Boy Scouts of America, Troop 89".
  - **VAISI row** opened: no description; a 180px homepage screenshot linking to vaisi.org, "vaisi.org", the panel-audience and fellows-on-steps photos linking to /vaisi, and "my VAISI highlights".
  - **Already in place:** VAISI out of the nav, no "now:" line on the home, "involvements" everywhere.
  - **Not applicable:** the trail home order (involvements before places), since places isn't on this home.
- **Nov 26 edits (Jason):**
  - The background is now his re-graded `background_screen saver_NOLS_2ppl_cropped_2.jpg`: same crop, slightly different after-effects. `scripts/make-2ppl-bg.py` reads it; the phone crop learns the new grade; still 12% dimmed; URLs moved to `?v=3`.
  - Copy: "making AI go well" (typo fixed), "my corner of the internet" (was pocket). "eraly.io" kept as he wrote it.
  - Home drops the one-liner ("I'm trying to make AI go well."): the name and links only.
  - **Contrast follow-ups for the slightly darker grade:**
    - the inner header's haze is a bit stronger on desktop
    - the full-width header strip now also applies under 52rem wide
    - the phone home caption moved back down 2.25rem, to where it sat with the one-liner, with a touch more haze
  - **Worst text pixel after the edits:**

    | Page | Viewport | Worst pixel |
    |---|---|---|
    | Home | 1440 | 5.02 |
    | Home | 768 | 4.80 |
    | Home | 390 / 375 / 360 / 430 | 4.51–4.67 |
    | Inner, links | 1440 / 1024 | 5.05+ |
    | Inner, large name | | 4.25+ (large text, needs 3:1) |
- **Account icons (Jason):**
  - The words "linkedin" and "substack" became a row of five small icons: LinkedIn, Substack, X, Instagram, Spotify (`src/components/SocialIcons.jsx`, inline SVG in currentColor, each with an accessible label and title, opening in a new tab). "meet" stays a word.
  - Desktop home: the icons sit on their own line, then "meet".
  - Inner header: icons then "meet", inline.
  - Phones: "meet" then the icons on one line, so the caption stays short and clear of the hiker, and the word sits in the lighter left sky. Icons only need 3:1 as non-text and are dark rust.
  - Text contrast after the change: 4.77+ at every size checked.
- **_3 photo and small icons under the name (Jason):**
  - The background is now `background_screen saver_NOLS_2ppl_cropped_3.jpg` (same crop, another re-grade; `?v=4`).
  - The account icons are much smaller: 13px on the home and 12px in the inner header, down from about 21px. They sit directly under the name in both places; the nav is back to the page words plus "meet". On touch screens each icon gets a bigger invisible tap area.
  - The _3 grade is a little darker again, so:
    - the home haze is a bit stronger and reaches lower
    - the phone caption starts a little higher (the icon row adds a line)
    - links over the photo are a step deeper: #331a0f, still the warm-brown family
  - **Worst link pixel:** 4.7+ at 1440, 1280, 1920, 768, 390 and 360. The large name on inner pages is 4.0+ (large text, needs 3:1).
- **No haze (Jason: the light patch behind the caption "definitely doesn't exist" in the photo):**
  - Confirmed: the background file is his photo, evenly 12% darker with no patch. The patch was the CSS veil. All veils are off now (home caption and desktop inner header); the phone inner-page strip is unchanged.
  - **To compensate:**
    - links over the photo are a near-black warm brown, #1f0e06 (hover black)
    - on phones the words flow "about me now / involvements / writing meet", so every link sits in the lighter left sky
    - the desktop inner header sits a little lower
  - **Worst text pixel without haze:**

    | Page | Viewport | Worst pixel |
    |---|---|---|
    | Home | 1440 | 4.73+ (links) |
    | Home | 768 | 4.59+ |
    | Home | 360 / 390 / 430 | 4.10–4.48 for "now" / "about me" |
    | Inner header | 1440 | 4.4+ |
    | Inner header | 1024 | 3.89+ |

    The name is 3.4–4.6 (large text, needs 3:1).
  - So some small links sit just under the strict 4.5 worst-pixel target. That's the cost of no haze on this mid-tone, dimmed sky. Options if it matters: a subtler veil, a slightly less dimmed photo, or bigger link text.
- **Nav and icons (Jason):**
  - No haze, nothing added to the photo.
  - "meet" is now a calendar icon between LinkedIn and Substack, linking to SavvyCal. Hovering it shows "Meet with me"; every icon shows its name on hover.
  - New Curius icon (one-colour version of its overlapping-squares mark) at the end, linking to curius.app/jason-chin.
  - New "travels" tab: the framed, drifting globe page, now titled Travels, at /travels (/places and /map still work).
  - Nav: about me, now, involvements, writing, travels.

## Travels globe colours (Nov 2026)
- Visited countries are no longer filled; each city glows fern green (#5f7656) inside its own country (TourGlobe glow mode, `--globe-glow`). Picked as G2 from the /globe-colours review page.
- Haze look: globe ocean and frame #eef0e9, as in G2.
- Boston (home) pin is heather (#a083ad), since that's where Jason lives now; the legend reads been / home / someday.
- "Going soon" dropped; Armenia joined the bucket list.
- The /map-colours and /globe-colours review pages exist on the dev server only.

## Things page (Dec 2026)
- New "things" page at /things, last in the nav after "places": one wall of songs, videos, art, memes and other media Jason likes, after Christine Corry's scrapbook, with a shuffle. Called "misc" for its first day. Pieces live in `src/data/things.jsx`. Songs show a small cover and play a 30-second preview on the page when clicked (Apple's clips, as on Christine's; Spotify's for the one song Apple lacks), with no link out.
- Shuffle never puts more than two songs next to each other, counting above, below and beside as seen on screen, and keeps the other kinds spread out too (`src/lib/shuffleWall.js`; Jason, 26 Dec 2026).
- Videos are marked by a small YouTube-shaped logo in the site's colours, top right, instead of a big play button in the middle (Jason, 26 Dec 2026). Other options: `/misc-mocks/play`, dev server only.
- Three MF DOOM albums share one card, covers side by side with no titles: Operation: Doomsday, Madvillainy, MM..FOOD. They play nothing; the whole card opens a Spotify playlist, the one music card that links out (Jason, 26 Dec 2026). The shuffle counts it as three songs, so no other song lands next to it.
- Albums are told from songs by their year after the artist and the edge of a record behind the cover (Jason, 26 Dec 2026). The three DOOM covers have only the record, as they have no words. Other options: `/misc-mocks/albums`, dev server only.
- Substack pieces show their own picture on top, then title, author and "read" with a small Substack mark; the whole card opens the piece (Jason, 28 Dec 2026).

## Places: flat map (Dec 2026)
- /travels is now a flat world map (`src/pages/Places.jsx`, `src/components/FlatMap.jsx`). Three looks to choose from: hue, dots, pins. The dev server has a switcher; `LOOK` in Places.jsx is what visitors get (hue until Jason picks).
- The globe is kept as a backup: `src/pages/MapPage.jsx`, at /places/globe on the dev server only.
- Places moved from `places.js` to `src/data/places.json`, so the editor at /places/edit (dev server only, `server/places.js`) can save text and photos. Photos are resized and lose their metadata, location included.
- After Jason's first look: all four options (hue, dots, pins, globe) stay for now. The hue is smaller and stays by each place. Going from one place to another mostly pans, easing out by at most 30%, on the globe and the flat map. The wheel zooms the flat map on the cursor, as on maptap.gg.
- Jason found the hand-made zooming awful and left the fix to Claude. The flat map now runs on MapLibre (`maplibre-gl`), with only our own country outlines: no tiles, keys or outside labels. Its shape is now Mercator. One turn of the wheel belongs to either the page or the map until it stops. On phones, two fingers move the map and one scrolls the page. The globe's wheel zoom now eases and holds the point under the cursor.
- By the awful zooming Jason meant going from city to city. Those moves now hold the zoom exactly, on the flat map and the globe, including the globe's automatic tour. This replaces the 30% easing out above.
- Legend (`MapKey.jsx`, on the flat map and the globe): "bucket list" instead of "someday", at reading size, with samples drawn like the marks on the map. People had found the colours confusing.
- Jason then chose the globe. /travels shows it (`MapPage.jsx`), with no tour and no previous / next / tour buttons: it stays put until it is turned by hand or a place is picked. The flat map is now the backup, at /places/flat on the dev server only, so MapLibre isn't in the live site's build.
- Dots and legend: lived (`lived: true` in places.json: Wyckoff, Charlottesville, Cambridge, València, Zahara de la Sierra, Mt. Pleasant), visited (all others), bucket list. "Home" is no longer marked. Bucket list: Armenia, Brazil, India, Mongolia, Nepal, Nigeria (South Korea removed 26 Dec 2026). They had a dot each for a moment; Jason found it weird, so they are only filled.
- Only lived places have the hue, on the globe, the flat map and in the legend. Visited places are a plain dot (Jason, 25 Dec 2026).
