---
type: location
id: prayer_room_main
prolog_id: can_perform_altar_rite/0
code_ref: src/components/PrayerAltarView.tsx
status: extracted
---

# Prayer Room and Altar

## Visual Details
- Sector B of the East Wing. Ancient Burmese Nat shrine with offering bowls and incense tiers.
- Scene assets: `/assets/scenes/prayer_room_overview.jpg`, `/assets/scenes/prayer_altar_zoom.jpg`.

## Connected Rooms
- [[Pathway-326]] (via `east_wing_fork`)

## Interactive Hotspots
- `prayer_altar`, `prayer_offering_table`, `prayer_stone_tablet`, `prayer_candle_tray`, `prayer_candle_1`, `prayer_candle_2`, `prayer_candle_3`, `prayer_nat` (`Room4BScene.tsx`).

## Clues Found Here
- Ritual site to summon [[Hostel-Guardian-Nat]] (`perform_nat_awakening/0`) using `black_beeswax_candle`, `matchbox_three_stars`, and [[Bronze-Prayer-Bell]].
