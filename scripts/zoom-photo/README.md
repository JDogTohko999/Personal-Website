Builds `public/bg5` (the full photo, graded to match today's background) for the home page's click-to-zoom-out (`src/components/useHomeZoom.jsx`).
No image libraries needed: node plus macOS `sips`. Run from a scratch folder holding these scripts and:

- `full.bmp`: the original `IMG_3136.JPG` (3024x2005), mirrored: `sips -s format bmp -f horizontal IMG_3136.JPG --out full.bmp`
- `wide.bmp`, `tall.bmp`: `public/bg4/twoppl-wide-1375.jpg` and `twoppl-tall-933.jpg` as BMP

Then `node reg.mjs` (aligns), `node grade.mjs` (learns the grade, writes `full-wide.bmp` and `full-tall.bmp`),
`node chk.mjs` (checks the edges), and `sips` to JPEG at quality 82.
