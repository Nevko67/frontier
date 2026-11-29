# Frontier v6

This branch starts as an exact gameplay copy of the completed v5 release at c16d72fb3dcd1d87fead8c0a0d755c901c7526b5. v6 now adds five-level upgrades with three branches per standard troop/tower type, combat projectiles and expanding Cannon impacts, a title-screen version badge, and the Wrath-only melee Dawnwarden.

- `main` remains the live v5 website.
- `codex/v6` is the separate development branch.
- The complete v6 project, including the multiplayer server, Worker backend, admin panel and tests, is in the local `frontier-v6` project folder and full-project ZIP. Backend/admin source is not added to this public frontend repository.
- The original storage keys are retained to preserve exact v5 behavior. A separate hosting origin will naturally keep browser data separate.
- A new v6 domain/backend has not been provisioned yet. The inherited static frontend's multiplayer link still goes to the existing v5 service until v6 hosting is configured.

## v6 gameplay

Unit research affects current and future troops; tower upgrades belong to individual buildings. Levels 2–3 improve base stats, Level 4 chooses a permanent branch, and Level 5 deepens it. Frost-themed branches require the Frosty availability flag. Sniper range tiers remain separate. Brood Carrier child caps begin at 2, 4, 6 before branching. Charger Gold drain stacks; movement slowing does not. Dawnwarden takes normal regular damage and 99% maximum HP per infinite-damage hit.

The local full project includes updated authoritative server rules and tests. These changes have not been deployed to the v5 service. Browser preview access was unavailable; automated client/engine checks are documented in the local v6 report.
