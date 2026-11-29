# World bible

Status: draft for user review (S-08) · Owner: Solution Architect

This file is the single source for the 5 worlds of Know Cultures on Bridges. Writers (levels), the UI developer (art, weather, music mood) and reviewers use it. All places, towns and characters are **fictional**. Each world is *inspired by* a large region of the world. It does not show a real country, and it never speaks for a whole people.

## Overview

```mermaid
flowchart LR
    w1["w1 Lantern Rivers<br/>A1 · East Asia"] --> w2["w2 Old Stone Crossings<br/>A1–A2 · Europe"]
    w2 --> w3["w3 Sunlit Gorges<br/>A2–B1 · Africa"]
    w3 --> w4["w4 Misty Peaks<br/>B1 · The Americas"]
    w4 --> w5["w5 Monsoon Arches<br/>B1–B2 · Middle East and South Asia"]
```

| World | Name | Inspired by | CEFR | Time and weather | Music mood |
| :--- | :--- | :--- | :--- | :--- | :--- |
| w1 | Lantern Rivers | East Asia | A1 | Spring morning, falling petals, soft mist on the water | Calm, plucked strings, light flute |
| w2 | Old Stone Crossings | Europe | A1–A2 | Light rain, then sun and a rainbow | Warm, accordion and strings, walking tempo |
| w3 | Sunlit Gorges | Africa | A2–B1 | Golden sunset, heat haze, dust in the light | Bright, hand drums and marimba |
| w4 | Misty Peaks | The Americas | B1 | Fog in the valley, snow at the top | Wide, guitar and pan pipes, slow build |
| w5 | Monsoon Arches | Middle East and South Asia | B1–B2 | Monsoon rain, then a night of lanterns and fireflies | Rich, strings and hand percussion, festive end |

## The traveller

The player character is a young traveller with a scarf and a small backpack. The traveller has no fixed gender, age or ethnicity in the text. The art uses a friendly, stylised design. The traveller never speaks in the levels; sentences are things the traveller sees, hears, or reads on the bridges.

## w1 Lantern Rivers (East Asia inspired, A1)

- **Feel:** quiet gardens, wide slow rivers, paper lanterns, tea houses, cherry and plum blossom.
- **Bridges:**
  - `moon-arch`: a high, round stone arch that makes a circle with its reflection.
  - `zigzag-wood`: a low wooden bridge with sharp turns over a pond.
  - `lantern-wood`: a flat wooden bridge with lanterns on posts.
  - `covered-wind-rain`: a covered wooden bridge with a roof and benches.
- **Palette:** blossom pink, jade green, ink blue, warm paper white, lantern red (accent only).
- **Foreground:** blossom branches, stone lanterns, reeds.
- **Fact themes:** garden bridges, tea, lanterns and festivals, covered wooden bridges, rice and food basics.

## w2 Old Stone Crossings (Europe inspired, A1–A2)

- **Feel:** old towns on rivers, markets, cafés, towers, boats on canals.
- **Bridges:**
  - `stone-arch-roman`: many round stone arches.
  - `covered-wood-alpine`: a long covered wooden bridge with painted panels.
  - `drawbridge`: a bridge that opens for boats.
  - `canal-step`: a small stepped bridge over a canal.
- **Palette:** warm stone, terracotta roofs, river teal, ivy green, wet-street grey.
- **Foreground:** flower boxes, street lamps, café chairs, pigeons.
- **Fact themes:** Roman engineering, covered wooden bridges, canals, markets and food, languages of the region.

## w3 Sunlit Gorges (Africa inspired, A2–B1)

- **Feel:** deep gorges, great waterfalls, savanna, busy river ports, modern cities next to old trade routes.
- **Bridges:**
  - `rope-gorge`: a rope and plank bridge over a gorge.
  - `ferry-dock`: a wooden dock and ferry crossing.
  - `steel-arch-falls`: a steel arch near a waterfall, with spray.
  - `cable-stayed-city`: a modern bridge with cables to a tall tower.
- **Palette:** sunset orange, ochre, baobab brown, river green, deep blue sky.
- **Foreground:** acacia branches, tall grass, birds.
- **Fact themes:** great rivers and waterfalls, famous bridges, trees and animals, textiles and markets, many languages.

## w4 Misty Peaks (The Americas inspired, B1)

- **Feel:** high mountains, deep valleys, foggy bays, forests, big modern cities.
- **Bridges:**
  - `grass-rope-andes`: a rope bridge woven from grass, high above a river.
  - `suspension-fog`: a long suspension bridge with towers in the fog.
  - `steel-truss-rail`: a steel truss railway bridge.
  - `log-forest`: a simple log bridge in a forest.
- **Palette:** fog grey-blue, pine green, rust red (towers), snow white, dawn gold.
- **Foreground:** pine branches, rocks, ferns, birds of prey far away.
- **Fact themes:** rope bridges that communities rebuild, long suspension bridges, mountains and rivers, food crops that started in the Americas.

## w5 Monsoon Arches (Middle East and South Asia inspired, B1–B2)

- **Feel:** wide rivers in old cities, many-arched bridges, tea and spice markets, monsoon forests, festivals of light.
- **Bridges:**
  - `many-arch-stone`: a long two-level bridge with many arches and tea rooms.
  - `living-root`: a bridge grown from the roots of rubber fig trees.
  - `monsoon-causeway`: a low stone causeway that water can flow over.
  - `lantern-boat`: a bridge of boats with lanterns, for the final level.
- **Palette:** turquoise tile, saffron, deep green, sandstone, night indigo with lantern gold.
- **Foreground:** palm and fig leaves, hanging lanterns, rain drops.
- **Fact themes:** historic many-arched bridges, living-root bridges, monsoon seasons, tea and spices, number systems and science history.

## Cultural content rules (FR-09)

1. **Fictional places, real facts.** Towns and characters are invented. A fact is about the real world, and it must be true.
2. **Every fact has a source.** Use a reliable public source. Examples: an encyclopedia such as Britannica, UNESCO pages, official tourism or government pages, or a national museum. Put the source in `fact.source` (title and site). No blogs, no forums, no AI answers.
3. **Small and kind.** One or two short sentences at the level's CEFR. No ranking of cultures ("the best", "the most primitive"), no "all people in X do Y".
4. **Hedge customs.** Write "Many people in some parts of East Asia drink green tea", not "Asians drink tea".
5. **Topics to avoid:**
   - religion as a joke or a puzzle answer
   - politics, wars and borders
   - stereotypes about food, dress, accent or skin
   - poverty as a scene
   - flags
6. **Names:** use common, easy names from many cultures in sentences, and mix them across worlds.
7. **Review:** a human (the user) approves every level before release (`review.status = approved`). The reviewer may remove any fact without giving a reason.

## Respectful-language checklist (for each level)

- [ ] No stereotype, joke or judgement about a group of people.
- [ ] The fact is true, hedged where needed, and has a reliable source.
- [ ] Names and situations are varied and normal.
- [ ] Nothing in the sentence would embarrass a player from the inspiring region.
- [ ] Distractors are not offensive words, and the explanations are kind.

## Art specification per world

Shared look: a "living picture book". Flat vector shapes with paper grain and soft gradients. Far layers are cooler and lighter; near layers are warmer and darker. The traveller's scarf uses the world accent colour.

Layer list (all worlds, back to front): `sky`, `far`, `mid`, `water`, `bridge`, `character`, `foreground`, `weather`.

| World | Time of day | Weather preset | Palette (hex) | Accent (scarf) |
| :--- | :--- | :--- | :--- | :--- |
| w1 | Dawn | `petals-mist` | `#F4C6D0` blossom, `#6FA58C` jade, `#2E4A62` ink blue, `#F7F1E3` paper, `#DDE7E3` mist, `#D94F30` vermilion | `#D94F30` |
| w2 | Golden afternoon after light rain | `drizzle-sun` | `#D8C3A0` warm stone, `#C0643E` terracotta, `#3D8C8A` river teal, `#5E7F3E` ivy, `#6B737A` wet slate, `#F3E7CF` cream sky | `#C0643E` |
| w3 | Sunset | `dust-haze` | `#F08A3C` sunset, `#D9A441` ochre, `#7A4E2D` baobab brown, `#7B5EA7` acacia violet, `#4E8C6A` river green, `#1F3B73` deep sky | `#7B5EA7` |
| w4 | Blue hour, fog and snow | `fog-snow` | `#A9B8C6` fog, `#2F5D50` pine, `#1E4E5C` deep teal, `#B8693A` copper, `#F4F7FA` snow, `#E8C36A` dawn gold | `#B8693A` |
| w5 | Monsoon dusk, then night | `monsoon-fireflies` | `#2AA3A3` turquoise, `#F2A33A` saffron, `#2F6B3F` deep green, `#D9B98C` sandstone, `#23264F` night indigo, `#F5D06F` lantern gold | `#F2A33A` |

Text never sits directly on these colours: it sits on plank or panel surfaces that meet 4.5:1 contrast (design tokens, S-14).

## Art direction notes for the UI developer

- **Abstracted architecture only:** no real landmarks, no flags, no religious symbols, no real logos. Bridges are drawn from the bridge types above, not copied from a real bridge. (Facts in the text may name real places; the art does not show them.)

- 5 to 7 parallax layers per world: sky, far, mid, water, bridge, character, foreground, weather.
- Every bridge type above needs plank anchors for 1 to 3 sentences.
- Each world has one signature moment at the end of level 10:

| World | Moment |
| :--- | :--- |
| w1 | Lanterns rise |
| w2 | A rainbow |
| w3 | The falls catch the sunset |
| w4 | The fog clears |
| w5 | A festival of lights |
