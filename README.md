# chuer-v2

Personal site for Chuer Yang, built from a Figma design.

Live at **https://chuery.github.io** — deployed from `main` by GitHub Actions.

## Stack

- **Vite** + **React** + **TypeScript**
- **react-three-fiber** / **three.js** for the interactive geodesic dome
- **react-router-dom** for routing
- **Figtree** (self-hosted via `@fontsource`)

## Running locally

```bash
npm install
npm run dev      # dev server with HMR
npm run build    # typecheck + production build
npm run lint     # oxlint
```

## Routes

| Path | Page |
| --- | --- |
| `/` | Home — intro, photo, bio, and the clickable 3D dome |
| `/dome` | Inside the dome — wireframe interior with labelled struts |
| `/cv` | CV |
| `/we-built-one` | Placeholder |
| `/my-theses` | Placeholder |
| `/geodesic-domes` | Placeholder |

## Design tokens

Defined as CSS custom properties in [`src/index.css`](src/index.css):

| Token | Value | Use |
| --- | --- | --- |
| `--bg` | `#AA0000` | Page background |
| `--title` | `#C7CBFF` | Headings, links, dome struts |
| `--text` | `#FFFFFF` | Body copy |

## Notes

- The dome is real geodesic geometry — a subdivided icosahedron clipped to its
  upper hemisphere, with every strut rendered as a line segment. See
  [`src/components/domeGeometry.ts`](src/components/domeGeometry.ts) and
  [`src/components/domeInsideGeometry.ts`](src/components/domeInsideGeometry.ts).
- Strut thickness uses three.js `LineSegments2` / `LineMaterial` rather than
  `LineBasicMaterial`, whose `linewidth` most WebGL implementations ignore.
- Clicking the dome on the home page zooms in and routes to `/dome`. The click is
  handled by a DOM wrapper rather than three.js raycasting, and `useNavigate` is
  called outside the `<Canvas>` so it stays within the router's React tree.
