# synthetiq-player-sources

Unofficial content-source modules for Synthetiq Player. Personal use. Authorised or openly licensed sources only.

Add in Player: `https://github.com/riddle450/synthetiq-player-sources`
The index is unsigned, so Player treats it as a community repository.

| Module | Content | Licence |
| --- | --- | --- |
| Pepper&Carrot | Webcomic by David Revoy (en, ja, fr, cn where translated) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |

## Test status
- Contract: modelled on a published Player image module; not checked against an official schema.
- Fixtures: `node scripts/test.mjs` (hand-made data following the documented API).
- Live source: **not tested**.
- Synthetiq Player on iOS: **not tested**.

Known limit: pages are requested as `.jpg`; any animated `.gif` page will not load.

## Build
`python3 scripts/build.py` rebuilds the ZIPs and `repository.json`.
