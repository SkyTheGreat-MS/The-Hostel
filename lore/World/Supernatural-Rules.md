---
type: world
id: supernatural_rules
prolog_id: nat_statement/4
code_ref: spirit_labyrinth.pl
status: extracted
---

# Supernatural Rules

## Dual Spiritual Entities
1. **[[Mama-May]] (The Victim)**
   - Cannot lie, but due to the trauma of her death, speaks only in poetic, symbolic riddles.
   - Decoding her clues soothes her spirit; misinterpreting her increases her grief.
   - Encountered on the [[Overlook-Balcony]] (where she seeks [[Letter-Ko-Zaw]] and drops [[Key-14]]) and in the climax.

2. **[[Hostel-Guardian-Nat]] (The Gatekeeper)**
   - Summoned at the [[Prayer-Room-Altar]] using [[Black-Beeswax-Candle]]s, [[Bronze-Prayer-Bell]], and matches (`perform_nat_awakening/0`, `can_perform_altar_rite/0`).
   - Speaks in **pairs of statements** where **exactly one is true** and **one is false** (`nat_statement/4`).
   - Categorizes player-presented items/clues into four epistemic tiers (`natKnowledge.ts`):
     - `truth`: Confirms mortal events witnessed in the spirit realm.
     - `deceit`: Deliberately misleads the investigator (e.g., claiming the companion locker key was burned in the dining hall incinerator).
     - `unknown`: Outside/mortal objects that mean nothing to the spirit realm (inflicts minor shock damage).
     - `forbidden_taboo`: Mentioning the [[Banyan-Wellhead-and-Well]] (`clue_banyan_well`, `clue_well_rumor`, `well_key`) triggers severe shock damage (`shockDamage: 5`) and threatens to extinguish the altar candles.

## Temporal Echo & Composure
- **1998 Temporal Echo**: The protagonist is trapped in 1998 while five friends in 2026 maintain the psychic anchor.
- **Composure (`composure/1`, `player_composure/1`)**: Mental stability drops when encountering spectral scares, failing locks, or trusting unverified falsehoods. If composure collapses, the journey ends prematurely.
