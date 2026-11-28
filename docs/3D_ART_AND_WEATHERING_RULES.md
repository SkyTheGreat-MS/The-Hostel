# 3D Art Direction, Natural Blending & Vintage Weathering Rules

**Setting:** 1998 Yangon Student Hostel (`The Hostel`)  
**Mood:** Liminal, damp, neglected, authentic Burmese dormitory decay  
**Core Rule:** Every surface, prop, and effect must look organically lived-in and naturally weathered—never factory-new, pasted-on, or geometrically rigid.

---

## 1. Natural Surface Blending (Zero Harsh Decals or Blotches)
- **No Flat Geometric Patches:** Never use opaque circles, hard-edged rectangles, solid-color decals, or pasted-on polygons for water puddles, rust spots, blood/grime smears, or wall stains.
- **Continuous Procedural Transitions:** All surface aging (peeling paint, dampness, mold, rust, dust, and wood wear) must use soft-feathered noise gradients and multi-channel PBR maps (**Base Color + Roughness + Bump/Normal**).
- **Flashlight & Grazing Angle Check:** Surfaces must hold up under close-up flashlight inspection:
  - **Rust & Oxidation:** High roughness (`0.75–0.95`), subtle pitted bump depth, bleeding naturally along seams, bolts, hinges, and vents.
  - **Dampness & Water Puddles:** Translucent/low-opacity flush layers with low roughness (`0.05–0.15`) so underlying floor tiles or concrete remain clearly visible with natural specular reflections.
  - **Plaster & Concrete:** Matte base (`0.80–0.95` roughness) with soft verdigris damp staining creeping upward from baseboards and downward from ceiling leaks.

## 2. Vintage 1998 Yangon Material Palette
- **Burmese Teak & Dorm Timber:** Deep aged teak, worn varnish along edges and handles, subtle grain bump, dark moisture staining near floors and window sills.
- **Painted Hostel Steel (Lockers, Bedframes, Cages):** Faded oxidized sea-green or grey enamel, chipped edges exposing dark bare iron, vertical rust streaks below vents and latches, and distressed/faded stenciled numbering.
- **Aged Paper & Documents (Slips, Letters, Rosters, Books):** Warm yellowed/ochre paper fibers, subtle crease/fold shading, ink bleed, and authentic Burmese typography—never flat pure white (`#FFFFFF`) planes.
- **Ceramics & Porcelain (Sinks, Toilets, Mugs):** Off-white/ivory enamel dulled by mineral scale, hairline cracks, and dark drain/rim staining.

## 3. Organic Cloth, Rope & Prop Geometry
- **No Blocky or Rigid Tubes:** Soft props—mosquito nets, soaking clothes, draped towels, hanging hemp ropes, and cobwebs—must never look like stiff boxes or segmented cylinders.
- **Gravity & Drape:** Use subdivided, softly folded cloth meshes and smooth curved splines/coils that sag, drape, and bunch naturally under gravity.
- **Physical Wear & Imprecision:** Background furniture, locker doors, and shutters should feature subtle asymmetric tilt, slight hinge sag, minor dents, and natural clutter placement rather than sterile mathematical grid alignment.

## 4. Authentic Burmese Localization & Diegetic Details
- **Proper Burmese Script:** Room plaques (`၄ခ`, `၄ဂ`), hostel slips, duty rosters, book spines, and inscriptions must use authentic, properly oriented Burmese script (never mirrored or placeholder gibberish).
- **Diegetic Storytelling Only:** Environmental clues (scratched mirror notes, `K.Z.` letter bundles, torn slip codes) tell the story visually without meta-spoilers or artificial glowing highlights.

## 5. Technical Hygiene & Preservation
- **Strict Room Isolation:** When detailing or modifying a specific room, never alter geometry, lighting, or scripts belonging to already-completed rooms.
- **Clean Meshes & Colliders:** Always apply transforms, recalculate outward normals, keep polygon counts lightweight, and pair complex props with clean, snag-free collision hulls.