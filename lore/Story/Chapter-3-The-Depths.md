---
type: story
id: chapter_3
prolog_id: chapter3_completed/0
code_ref: spirit_labyrinth.pl
status: extracted
---

# Chapter 3: The Depths & The Séance Climax

## Summary
Escaping into the stormy courtyard, the protagonist uncovers the final truth beneath the banyan well and returns to the 2026 séance circle.

## Key Events
- Enter [[Outer-Grounds-Courtyard]] (`escaped_interior/0`).
- Descend into [[Subterranean-Garage]], solve the drain valve mini-game (`drain_garage/0`), and collect `iron_pulley` and `rusty_machete`.
- At [[Banyan-Wellhead-and-Well]]:
  - Sever overgrown banyan roots with `rusty_machete` (`cut_banyan_roots/0`).
  - Mount `iron_pulley` (`mount_well_pulley/0`) and rig `coiled_nylon_rope` (`rig_well_rope/0`).
  - Descend into the dried well (`descend_into_well/0`).
- Inside the well: insert and play [[Cassette-Tape-May]] (`insert_cassette_tape/0`, `play_cassette_tape/0`), unlocking the storm conduit (`unlock_storm_conduit/0`).
- Crawl through the storm conduit into [[Room-101-Seance]] (`chapter3_completed/0`).
