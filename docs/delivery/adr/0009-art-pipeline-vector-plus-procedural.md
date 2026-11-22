# ADR-0009: Art pipeline: team-made vector art and procedural effects

Status: proposed (gate 2), default assumed after gate 1 (requirements analyst); the user can still choose a commission · Date: 2026-11-20

## Context

The user wants visual excellence. The source of art, music and sound is an open question in the requirements. Every asset needs proof of licence (`asset-licensing`).

## Decision (recommended)

- **Scenery and bridges**: layered vector illustrations (SVG) made by the UI developer for each world, from the palettes in the world bible, exported at build time to WebP or AVIF texture atlases at 1x and 2x.
- **Life comes from code**: water, sky gradients, light shafts, fog and weather are shaders and particles, so the scene moves without large frame-by-frame art.
- **Character**: layered vector parts with a code rig (walk, idle, cheer, stumble, cross).
- **Music and sound effects**: licensed from royalty-free or CC0 libraries, each with a row in `docs/assets-register.md` (source, licence, proof). No asset with "non-commercial" or unclear terms.
  - *Update 2026-11-20 (S-22):* the team generates the music loops and the sound-effect sprite with its own deterministic code (`frontend/tools/audio`, no samples). This is team-made work, within the user's choice "Team-made + CC0 audio". Licensed CC0 or royalty-free audio stays allowed if the user asks for a swap after the audition. Each generated file still has a row in `docs/assets-register.md` (source: team code).
- **Fonts**: SIL Open Font License, self-hosted.
- If the user chooses to commission an illustrator or a composer, their files replace the team-made layers with the same layer names and atlas sizes; the engine does not change.

## Options rejected

| Option | Why not |
| :--- | :--- |
| AI-generated images or music | Unclear licence and provenance, inconsistent style across worlds. |
| Stock illustration packs | Rarely one consistent style across 5 worlds; licence terms often forbid use in apps. |
| Frame-by-frame sprite animation | Large downloads and a lot of art work. |

## Consequences

- The visual bar depends on the UI developer's illustration time. The plan has one story for the engine, three for effects, character and bridges, and two for world art.
