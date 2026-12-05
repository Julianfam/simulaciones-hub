# Tiny Worlds / Micro Mundos hub

Catalog site for the Tiny Worlds (Micro Mundos) collection of educational 3D simulations and games, in Spanish and English.

**Live demo:** https://simulaciones-hub.vercel.app

Part of Tiny Worlds by Magical Realism.

The hub lists each simulation with its live URL (Solar System, Semi Platoon, Circulatory System, Antarctica, and the rest of the collection) and a back-link pattern the individual sims use.

## Tech stack

Static JavaScript, HTML, and CSS. `src/` is the source; `web/` is the built web copy. Optional `api/suggest.js` supports suggestions. Build helpers: `build.sh`, `build_web.py`.

## Run

Open `src/index.html` locally, or serve the `src` (or `web`) folder with any static file server.
