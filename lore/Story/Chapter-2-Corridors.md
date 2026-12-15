---
type: story
id: chapter_2
prolog_id: chapter/1
code_ref: spirit_labyrinth.pl
status: extracted
---

# Chapter 2: Corridors of the Past (East & West Wings)

## Summary
The protagonist explores the haunted residential corridors, communal washrooms, student locker bay, prayer shrine, and caretaker's office.

## Key Events
- **West Wing**: Explore [[West-Wing-Washroom]], retrieve [[Small-Brass-Key-32]] from the soaking uniform pocket and `coiled_nylon_rope` from the overhead drainage pipe.
- **East Wing**:
  - Open Locker 32 in [[East-Wing-Lockers]] to find [[Cipher-Note-32]] (`8 1 4 0 9 2` reversed -> `290418`) and [[Sandar-Ko-Zaw-Letters]].
  - Open Locker 09 for `black_beeswax_candle` and `matchbox_three_stars`; Locker 10 for `battery_pair`.
  - Unlock [[Caretaker-Office]] using the 6-digit combination `290418` (`attempt_caretaker_combination/1`), retrieve `bronze_prayer_bell`, and survive the blackout/spectral climax (`trigger_caretaker_climax/0`).
  - Perform the altar rite at [[Prayer-Room-Altar]] (`perform_nat_awakening/0`) to summon and interrogate [[Hostel-Guardian-Nat]].
- **Overlook Balcony**:
  - Power the radio on [[Overlook-Balcony]] with `battery_pair` to dissolve static into May's song.
  - Hand over [[Letter-Ko-Zaw]] to [[Mama-May]] (`handover_letter/0`), soothing her spirit and receiving [[Key-14]] (`pickup_key_14/0`).
  - Unlock Locker 14 (`unlock_locker_14/0`) to obtain [[Key-Stairway-Gate]] and `cassette_tape_may`.
  - Unlock the Stairway Exit Accordion Gate (`unlock_stairway_gate/0`) to escape into [[Outer-Grounds-Courtyard]].
