---
type: world
id: contradictions_to_fix
prolog_id: none
code_ref: src/data/natKnowledge.ts
status: needs-review
---

# Contradictions & Gaps To Fix

1. **Guardian Nat's Claim About Key 14 vs. Actual Gameplay**
   - In `src/data/dialogues.ts` (`NAT_DIALOGUE.locker_14_key`) and `src/data/natKnowledge.ts` (`brass_key` / `small_brass_key_32`), [[Hostel-Guardian-Nat]] claims the companion locker key was thrown into the dining hall incinerator and burned to ash.
   - In actual gameplay (`spirit_labyrinth.pl` Section 11 & `dialogues.ts` `MAY_BALCONY_NORMAL_THANKS_KEY14`), [[Mama-May]]'s spirit on the [[Overlook-Balcony]] drops [[Key-14]] for the player. (This is marked `tier: 'deceit'` in `natKnowledge.ts`, so it is an intentional lie by the Nat, but worth noting clearly.)

2. **Broken Locket Reference**
   - `NAT_DIALOGUE.broken_locket` in `src/data/dialogues.ts` describes a "broken locket" (*ဖြေဖျောက်ရာ ဆွဲသီး*) torn from May's neck to pacify her wrath.
   - However, no locket item exists in `src/data/items.ts` (`ITEM_DATABASE`) or `src/data/gameData.ts` (`ITEMS`).

3. **Legacy Character Aliases**
   - `src/data/characterData.ts` defines 6 primary investigators (`moe_stheinkha`, `ye_yint_hein`, `may_jewel`, `yin_min_htike`, `hsu_myat_shein`, `mona`) plus 6 legacy aliases (`thazin`, `kyaw_swar`, `su_su`, `htet`, `aye_aye`, `min_khant`) sharing identical stats and avatars.

4. **Séance Room Location (Room 4B vs. Room 101)**
   - `src/data/gameData.ts` includes `seance_room_4b_2026.jpg`, whereas the Chapter 3 climax view is `src/components/Room101SeanceClimaxView.tsx` (`[[Room-101-Seance]]`).
