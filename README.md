# muhammad-bilal-arshad.github.io

Personal site of Muhammad Bilal Arshad. Static, no backend, no packages to install.

| To change | Edit |
| --- | --- |
| Any text, project, job, skill or publication | `content.mjs` |
| Photo and CV | Add `public/photo.jpg` and `public/cv.pdf` |
| Layout | `src/page.mjs` |
| Colours and spacing | `src/styles.css` |
| Signs on the opening drive | `drive` in `content.mjs` |
| Opening drive | `src/js/drive.js` |
| Car, ferry, lorry and tram | `src/js/vehicles.js` |
| Road beside the jobs, and the arrival at the end | `src/js/journey.js` |
| Mountains and city | `src/js/scene.js` |
| Project, research and campus illustrations | `src/js/art.js` |
| Drawn portrait | `src/js/avatar.js` (pick the clothes with `outfit` in `content.mjs`) |

Preview on your computer (Node 20 or newer): `npm run preview`, then open http://localhost:4173

Every push to `main` builds the site and publishes it to GitHub Pages.

`public/social.png` is the link preview image. It has the name and headline drawn in, so replace it if those change.

The earlier "32 x 32" opening is kept in `archive/opening-32x32`. To bring it back, copy those files over `src`.

The font is Archivo, under the SIL Open Font License (`src/assets/archivo-LICENSE.txt`).
