# Frontier v6

This branch starts as an exact gameplay copy of the completed v5 release at c16d72fb3dcd1d87fead8c0a0d755c901c7526b5. v6 now adds five-level upgrades with three branches per standard troop/tower type, combat projectiles and expanding Cannon impacts, a title-screen version badge, and the Wrath-only melee Dawnwarden.

- `main` remains the live v5 website.
- `codex/v6` is the separate development branch.
- The complete v6 project, including the multiplayer server, Worker backend, admin panel and tests, is in the local `frontier-v6` project folder and full-project ZIP. Backend/admin source is not added to this public frontend repository.
- v6 uses separate browser storage keys and a separate replay database, so sharing a GitHub Pages origin with v5 does not overwrite v5 progress.
- A new v6 domain/backend has not been provisioned yet. The inherited static frontend's multiplayer link still goes to the existing v5 service until v6 hosting is configured.

## v6 gameplay

Unit research affects current and future troops; tower upgrades belong to individual buildings. Levels 2–3 improve base stats, Level 4 chooses a permanent branch, and Level 5 deepens it. Frost-themed branches require the Frosty availability flag. Sniper range tiers remain separate. Brood Carrier child caps begin at 2, 4, 6 before branching. Charger Gold drain stacks; movement slowing does not. Dawnwarden takes normal regular damage and 99% maximum HP per infinite-damage hit.

The local full project includes updated authoritative server rules and tests. These changes have not been deployed to the v5 service. Browser preview access was unavailable; automated client/engine checks are documented in the local v6 report.

## Inspection and manual orders

Select a friendly unit or tower for live HP, damage, range, reload, current order and exact next-upgrade changes. Brood Carriers show living offspring/capacity and spawn countdown. With no friendly selection, clicking a visible enemy inspects it.

Click a visible enemy with a selection to focus it. Move and fight and Move, ignore enemies choose destination behavior. Ignore enemy excludes a chosen target from direct targeting until cleared or explicitly focused again; incidental splash and passive effects can still affect it. Attack during current movement changes the stance while travelling.

Open Saved routes and shortcuts, record up to 32 waypoints, choose a letter or digit and whether to fight, then save. Select troops and press that key. Bound route keys take priority over old shop/camera shortcuts only with mobile troops selected; arrow keys always pan. Routes end in Hold and are kept with the match/save. Auto, Hold and new orders replace current routes. New maps start with no routes. Routes are private to their player seat and are not shared with the opponent. Focus orders use current vision and last visible positions only.

The full local backend validates these commands. The public v6 frontend still links to the existing v5 multiplayer service; use the local full v6 project or provision a separate v6 backend to test these orders in PvP. This update does not deploy the development gameplay to live v5.

## GitHub Pages

The separate v6 solo website is published under /frontier/v6/ alongside stable v5 at /frontier/. Browser saves, Crown wallets, settings, replay databases and room-session keys are isolated for v6. The v6 files in the main branch are a publication copy of the codex/v6 frontend. Do not copy backend/admin source into that public folder.

## Follow orders

Select troops, choose Follow friendly unit, then click a living friendly mobile leader. A selected leader is automatically excluded from its followers. Followers keep roughly two tiles away, defend themselves by default and honor the current-movement attack toggle. New orders, Auto or Hold replace Follow; a dead leader makes followers Hold. Friendly follow chains are allowed, but loops, enemy leaders and buildings are rejected. Follow targets are included only in the owning player’s snapshot.

## Map variety

Solo and bot spectator setup offer Random layout, Balanced frontier, Open plains, Mountain passes, Deep woods and River crossings. Layouts remain 50×50 and rotationally mirrored, with connected castles and reachable resources. Layout is retained in saves/replays; random selection is seed-based. PvP keeps its existing balanced map.
