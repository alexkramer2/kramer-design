# Kramer Design

Portfolio site for www.kramerdesign.org. Plain HTML, CSS and a little JavaScript, with no build step.

- Pages: `index.html` (home) and `blank*.html`. The file names match the old page addresses so existing links keep working.
  `blank` FIT, `blank-1` Volt, `blank-2` Closet, `blank-3` Ticker, `blank-4` Fearless Inventory, `blank-5` Best One in Your Row,
  `blank-6` Junk Drawer, `blank-7` Metro Milano, `blank-8` About, `blank-9` Die Up, `blank-10` Employ
- `css/site.css`: header, footer, fonts and motion. Each page also has its own stylesheet for positions and sizes.
- `js/site.js`: logo that follows the mouse, video pause, side menu highlight.
- `originals/`: full-quality images and videos saved from Wix. Kept on this computer only, so back it up.

Preview: run `node preview.mjs`, then open http://127.0.0.1:4173

Before publishing a change to CSS or JS: run `node version.mjs`, so visitors get the new file instead of an old saved copy.
