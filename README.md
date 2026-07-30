# Air Flight Navigation

Application of Space Vectors in Air Flight Navigation — a React + Vite port
of the original Python (CustomTkinter + Matplotlib) desktop app. All logic,
data, layout, and visuals are unchanged; only the implementation language
changed (Python → JavaScript/React) so the app can be deployed on the web
instead of packaged as a Windows `.exe`.

## What was ported

- `main.py` (CustomTkinter UI + app logic) → `src/App.jsx` + `src/App.css`
- `math_engine/flight_calculator.py` → `src/lib/flightCalculator.js`
- `math_engine/flight_time.py` → `src/lib/flightTime.js`
- `data/airports.py` → `src/data/airports.js`
- `math_engine/vector_visualization.py` (Matplotlib 3D quiver, drag-to-rotate)
  → `src/components/VectorVisualization.jsx` (Three.js + OrbitControls)

The color palette, fonts, field layout, stat chips, results text, and the
3D "drag to rotate" vector visualization all match the original app.

## Getting started

```bash
npm install
npm run dev       # start the dev server
npm run build     # production build -> dist/
npm run preview   # preview the production build locally
```

## Deploying

`npm run build` outputs a static site in `dist/`. That folder can be
deployed to any static host (Vercel, Netlify, GitHub Pages, Cloudflare
Pages, S3, etc.) — no server/runtime required.
