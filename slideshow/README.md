# Sponsor slideshow — `/slideshow/`

These notes are for the next person who updates the event-day sponsor slideshow. It is a 16:9 loop on the venue screens: sponsor logos inside the white ornament circle, the host badges, and a fixed dinner-line box.

## Files

| File | What it does |
|------|--------------|
| `index.html` | The page. **Bump the `?v=` on `slideshow.css`, `slideshow.js` and `food-line.js` whenever you change them**, or laptops will keep running the old cached copy. |
| `slideshow.js` | Builds the weighted slide deck from the two data files below and renders each slide. |
| `slideshow.css` | Layout. The logo area is `.ornament-layer`, which sits inside the white circle of the template. |
| `slideshow-config.json` | Timing, how often each tier appears, slide tier labels, names under logos (`recognitions`), and the dinner-line settings (`foodLine`). |
| `food-line.js` | The dinner-line "boarding" box below the host logos. |
| `sponsor-slide-template.png` | The 1920×1080 background artwork. |

The slides come from the same data files as the website:
- `../data/toydrive-2026-sponsors-display.json`
- `../data/toydrive-2026-volunteers-display.json`

Add a sponsor there once and they appear on the site and in the slideshow.

## Adding or changing a sponsor

1. **Add the entry and logo** in the sponsors data file, the same way as for the website. See the `festival-sponsor-logos` skill for logo prep.
2. **Set how often it shows.** `tier` decides this through `tierImpressions` in the config file: Title shows 5 times per cycle, Presenting 4, Celebration 3, Community 2, Friend and in-kind 1. A tier that isn't listed shows once.
3. **Put a person's name under the logo** (optional; slideshow only, never the flyer). Add a line to `recognitions` in the config file:
   ```
   "Sponsor Name": "Person Name"
   ```
   The key must match `name` in the data file exactly.
4. **Override a single sponsor** with these optional fields on its entry in the data file:

   | Field | Effect | Example |
   |-------|--------|---------|
   | `slideTierLabel` | Text under the logo, replacing the tier label | `"Printing Sponsor"` (CrossCountry / Kevin) |
   | `slideImpressions` | How many times per cycle it shows, replacing the tier default | `2` |
   | `slideLogoScale` | Shrinks the logo to between 0.3 and 1 of its normal size | `0.78` (Hook & Reel) |

5. **Preview locally and check every new slide** (steps below).

## Logos that poke past the circle

- **Wide logos.** Anything wider than 1.6:1 is shrunk to 80% automatically.
- **Tight-cropped logos.** Logos between square and 1.6:1 can still reach the circle's curved top or sides when the file is cropped right to the artwork or has a solid white background. American Furniture Galleries (1.31:1) fits because its file has built-in padding. Hook & Reel (1.37:1) didn't, because its file is cropped tight.
- **The fix** is `slideLogoScale` on that sponsor's entry. Values in use now:

  | Sponsor | `slideLogoScale` |
  |---------|------------------|
  | Hook & Reel | 0.78 |
  | Chason's Crab Stadium | 0.84 |
  | Duc Huong | 0.88 |
  | Bánh Mì House | 0.86 |

  Start around 0.85 and go lower until the whole logo, including any white background box, sits inside the circle with a little margin.
- **Don't change the 1.6 threshold** to fix one logo. Other logos would shrink too.
- **Check by eye.** Pause the slideshow, open the slide list (click the `n / N` counter), jump to the sponsor and look at the circle edge. Logos to recheck after any CSS change:
  - Chason's, Hook & Reel, Duc Huong, 18 Grams and Nikki Win Team (between 1.15:1 and 1.6:1)
  - Anything with a `cardBg` colour plate

## Dinner-line box (`food-line.js`)

Dinner is served by wristband code. This follows section 6, "Food service priority and wristband system", of Nikki's printing checklist (screenshots in the Nikki/Ellie/Mamie group text, 12/5/26):

| Order | Who | How they're marked |
|-------|-----|--------------------|
| 1st | Sponsors | Sponsor lanyard |
| 2nd | Registered guests who brought toys | Wristbands RT1, RT2, RT3… |
| 3rd | Unregistered guests who brought toys | Wristbands T1, T2, T3… |
| 4th | Everyone else, including registered guests without a toy | NR / NT |

**What the box shows.** RT and T are called in blocks of 20. The box says, for example, "NOW SERVING FOOD FOR · Wristbands · **RT 1–40**", and each call stays open to the groups called before it:
- RT calls add "Sponsors welcome as well".
- T calls add "Sponsors & all RT wristbands welcome as well".
- The final "Everyone" call says all guests are welcome.
- Before dinner starts, the box shows "Coming up" with "Dinner line opens at 5:30 PM".

Ellie approved this wording (12/5/26, via Bao). Check with her before changing it.

**Settled (Bao, 12/5/26):**
- Registered guests who did not bring a toy are part of "Everyone".
- VIPs: ushers direct them to their buffet as needed. The box only shows that sponsors go first and has no separate VIP line.

**Operator controls.** There are no keyboard shortcuts for the dinner line, because no one would remember them (Bao, 12/5). The only control is the **Dinner line** button in the control bar. Clicking it opens a small window and pauses the slideshow. The window has:
- one button per group
- **−20 / +20** for the number range
- a "Show box on screen" checkbox

Closing it (×, Esc, or a click outside) resumes the slideshow. While the window is open, Space and the arrow keys don't change slides.

**Other notes:**
- **Reloads:** the call is saved on that laptop (`localStorage`) and remembers how far RT and T each got, so a reload or switching groups keeps the right range.
- **Several screens:** each laptop is separate. If more than one screen runs the slideshow, update each one.
- **URL option:** `?food=off` hides the box for that visit only.
- **Settings** (`foodLine` in the config file):
  - `stepSize` (default 20)
  - `maxNumber`: the highest wristband number; empty means no cap
  - `standbyText`
  - `enabled`
- **Pausing:** the window uses `window.slideshowControl` (pause, resume, isPaused), which `slideshow.js` provides.

## Other slideshow controls and URL options

**Keys:**

| Key | Action |
|-----|--------|
| Space | Pause or resume |
| ← / → | Previous / next slide |
| F | Fullscreen |
| R | Reload the sponsor data without reloading the page |

**URL options:**
- `?speed=0.5` makes slides change twice as fast.
- `?tier=Community` shows only one tier.

The control bar appears when you move the mouse and hides again after a few seconds.

## Preview before pushing

```bash
cd Operations/Sites/elkgrovetoydrive
python3 -m http.server 8765 --bind 127.0.0.1
# open http://127.0.0.1:8765/slideshow/
```

- **Use a local server.** The page won't load from a plain `file://` path, because it fetches the data files.
- **Bao previews before every push.** Show him a screenshot and push only on a clear go.
- **Pushing:** the site is a GitHub Pages repo. Push straight to `main`.
