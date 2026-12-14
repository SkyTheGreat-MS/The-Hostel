---
type: character
id: prayer_nat
prolog_id: nat_summoned/1
code_ref: src/data/natKnowledge.ts
status: extracted
---

# အစောင့်နတ် (Hostel Guardian Nat)

## Role
- Ancient Burmese Guardian Nat of the hostel, summoned at the [[Prayer-Room-Altar]].
- Acts as the spiritual gatekeeper during Chapter 2 interrogation.

## Speech Style / Voice
- Speaks in **pairs of statements** where **exactly one is true and one is false** (`nat_statement/4`).
- Dismissive of mortal objects (`compass`, `bobby_pin`) and bureaucratic records (`warden_ledger`).
- Hostile and threatening when the [[Banyan-Wellhead-and-Well]] is mentioned (`forbidden_taboo`).

## Relationships
- **[[Mama-May]]**: Knows she was strangled during the 1998 monsoon week and that her resentment binds the floor.
- **[[Hostel-Warden-Caretaker]]**: Refuses to comment on mortal clerks' ink (`warden_ledger`).

## Alibi / Secrets
- Lies about [[Key-14]] being burned in the dining hall incinerator (`NAT_DIALOGUE.locker_14_key`, `NAT_KNOWLEDGE_BASE.brass_key`).
- Forbids speaking of the banyan wellhead, claiming the banyan roots suck blood in the dark.

## Code References
- [natKnowledge.ts](file:///D:/The-Hostel/src/data/natKnowledge.ts#L15-L89)
- [dialogues.ts](file:///D:/The-Hostel/src/data/dialogues.ts#L92-L103)
- [spirit_labyrinth.pl](file:///D:/The-Hostel/spirit_labyrinth.pl#L26-L50)
- Portraits: `/assets/characters/guardian_nat_neutral.png`, `/assets/characters/guardian_nat_pensive.png`, `/assets/characters/guardian_nat_warning.png`
