---
type: location
id: banyan_wellhead
prolog_id: descend_into_well/0
code_ref: src/components/BanyanWellheadView.tsx
status: extracted
---

# Banyan Wellhead & Well Interior

## Visual Details
- Stone well overgrown with thick banyan aerial roots in the courtyard; deep dark well interior leading to a storm conduit.
- Scene assets: `/assets/scenes/banyan_wellhead_exterior.jpg`, `/assets/scenes/well_interior_deep.jpg`.

## Connected Rooms
- [[Outer-Grounds-Courtyard]]
- [[Room-101-Seance]] (via opened storm conduit, `unlock_storm_conduit/0`)

## Interactive Hotspots
- `courtyard_banyan_tree`, `courtyard_stone_well` (`Room4BScene.tsx`).

## Clues Found Here
- Requires `rusty_machete` (`cut_banyan_roots/0`), `iron_pulley` (`mount_well_pulley/0`), and `coiled_nylon_rope` (`rig_well_rope/0`) to descend.
- Inside the well: cassette player puzzle using [[Cassette-Tape-May]] (`insert_cassette_tape/0`, `play_cassette_tape/0`) to unlock the storm conduit.
