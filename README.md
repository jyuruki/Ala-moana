# Ala Moana · Walk the Center

An unofficial, researched, walkable 3D interpretation of Ala Moana Center on Oʻahu.

[Open the verified live recreation](https://ala-moana.insub.chatgpt.site)

The project models the full mall site as a browser-based first-person environment: the roughly 600-meter ʻEwa-to-Diamond Head retail spine, four public levels, Centerstage, Makai Market, the koi gardens, Target's mauka branch, anchor shells, parking structures, surrounding roads, beach-side context and 348 current/open tenant names reconciled to the official directory.

## Controls

| Action | Desktop | Touch |
|---|---|---|
| Walk | `WASD` or arrow keys | Left virtual stick |
| Look | Mouse | Drag right side |
| Move faster | `Shift` | Push the stick fully |
| Jump | `Space` | Jump button |
| Directory | `F` | Directory button |
| Full map | `M` | Map button |
| Enter a store | `E` at its doorway | On-screen prompt |
| Escalator / elevator | `E` near a circulation core | On-screen prompt |
| Pause | `Esc` | Ala Moana `A` button |

The searchable directory doubles as fast travel, so every modeled store, nested anchor venue and landmark can be reached without crossing the entire site on foot.

## What is modeled

- Street Level 1, Mall Level 2, Level 3 and the east-side Hoʻokipa Terrace
- Centerstage with balcony overlooks, gabled translucent roof and seating
- Makai Market, The Lanai and current restaurant/store placement groups
- 358 enterable storefront floors with open doorways, furnished shells, merchandise, lighting and category-specific layouts
- 11 detailed cafés, bars and restaurants nested inside Foodland Farms, Macy's, Target, Barnes & Noble and Nordstrom
- Reference-led hero treatments for Apple, Chanel, Louis Vuitton, Foodland Farms, Target, Bloomingdale's, Macy's, Nordstrom, Uniqlo, Tesla, Tori Richard and other photographed tenants
- Contemporary ʻEwa Wing, older Diamond Head Wing and the Target mauka spur
- Koi channels, lava-rock landscaping, palms and simplified public-art markers
- Nordstrom, Macy's, Bloomingdale's, Target, Foodland Farms and other anchor masses
- The vacant former Neiman Marcus and former Saks OFF 5TH shells as of August 2026
- Nine-level Mauka ʻEwa parking structure plus five peripheral garages, bridges, ramps, cars and surface stalls
- Ala Moana Boulevard, Kapiʻolani Boulevard, Kona Street, Piʻikoi Street and Atkinson-side context
- Radius-aware collision against walls, glass, rails, columns, fixtures, planters, cars, dining clusters and public art, with sub-stepped movement to prevent tunneling
- Desktop pointer-lock controls, mobile dual-touch controls, minimap, level travel, time-of-day lighting and optional ambient sound

This is designed for recognition and exploration rather than survey-grade accuracy. Overall massing, wings, anchors, parking, major landmarks and directional relationships follow public sources; individual storefront dimensions and some circulation details are simplified for browser performance.

## Research basis

The model was assembled from the [official interactive map](https://www.alamoanacenter.com/en/map/), [current directory](https://www.alamoanacenter.com/en/directory/), [visitor and parking information](https://www.alamoanacenter.com/en/visit/), current published floor maps, aerial imagery, architectural/engineering project pages, local reporting and public Google Maps/Yelp/visitor photography. Public photos were used only as visual reference; no third-party photographs are bundled as game textures.

Particularly useful references include:

- [Official Ala Moana Art Walk](https://www.alamoanacenter.com/en/visit/the-art-walk/)
- [Current floor-map article](https://www.kaukauhawaii.com/editornews/75059/)
- [ʻEwa expansion design](https://pbrhawaii.com/projects/ala-moana-center-expansion/)
- [ʻEwa expansion structural description](https://www.mka.com/projects/ala-moana-center-ewa-retail-and-mauka-parking-expansion/)
- [Parking guide and garage topology](https://www.hawaiimagazine.com/hawaii-survival-guide-where-to-find-the-best-parking-at-ala-moana-center/)
- [Public Ala Moana visitor photos on Yelp](https://www.yelp.com/biz_photos/ala-moana-center-honolulu)
- [Ala Moana Center place photography on Google Maps](https://www.google.com/maps/search/?api=1&query=Ala%20Moana%20Center)
- [Visitor photo tour](https://hawaii.com/blog/a-visitors-guide-to-ala-moana-shopping-center)
- [Neiman Marcus closure reporting](https://alohastatedaily.com/2026/03/09/neiman-marcus-to-close-at-ala-moana-center/)

## Local development

Requires Node.js 22 or newer.

```bash
npm install
npm run dev
```

Production checks:

```bash
npm run lint
npm run typecheck
npm run audit:layout
npm test
npm run build
npm run build:github
```

The main build targets the hosted Vinext application. `build:github` produces the static GitHub Pages artifact in `github-dist/`. The included Pages workflow deploys pushes to `main` once **Settings → Pages → Source** is set to **GitHub Actions** for the repository.

## Disclaimer

This fan-built project is not affiliated with or endorsed by Ala Moana Center, GGP/Brookfield, or any tenant. Retailer names identify real-world locations for wayfinding context. Directory tenants change frequently; the modeled directory reflects research performed in August 2026.
