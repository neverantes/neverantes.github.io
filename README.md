# neverantes

Buildless dark-themed product website for https://neverantes.github.io.
Publish this repository's root through GitHub Pages. No build step or dependencies.
The `.nojekyll` marker enables ordinary static-file hosting.

Preview with `python -m http.server 8081` from this directory and open
http://localhost:8081. All styling and images are local.

A.ON is the first product. Its own website, downloads and invitations live at
https://aonx.nekoweb.org. The download button links directly to the current signed
release at the stable `/downloads/AON.exe` address. The sibling app's `scripts/prepare-web-release.cjs` updates release.json
and the static fallback link here as part of preparing a new public release.
Upload the A.ON download artifacts before publishing updated links here.

## License

The original website source is licensed under [BSD-2-Clause-Patent](LICENSE).
Copyright (c) 2026, neverantes.

Linked applications are separate works; this website license does not change
their licenses or third-party notices.

## Interface palette

`assets/style.css` keeps the dark surfaces, text and control states in semantic
CSS variables aligned with A.ON’s monochrome dark theme. Reuse these variables
for new elements. The colored names in the illustrative chat represent profile
colors, as they do in A.ON; they are not interface accents.
