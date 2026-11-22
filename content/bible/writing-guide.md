# Writing guide

Status: draft for user review (S-08) · Owner: Solution Architect

How to write a level. Read [worlds.md](worlds.md) first. The validator (`npm run content:validate`) checks the structure; this guide covers what a machine cannot check.

## Workflow

```mermaid
flowchart LR
    draft["1. Draft sentences,<br/>answers, distractors"] --> layout["2. npm run content:layout<br/>(places the crossings)"]
    layout --> validate["3. npm run content:validate"]
    validate -->|errors| draft
    validate --> review["4. npm run content:review -- wN<br/>(review pack)"]
    review --> user["5. User approves<br/>review.status = approved"]
```

## Difficulty path (FR-08)

Difficulty must not fall from one world to the next. Inside a world it rises slowly from level 1 to level 10.

| World | CEFR | Grammar focus | Vocabulary themes | Blanks per level | Max grid | Words per sentence | Hints |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| w1 | A1 | *be*, *have*, present simple, *a/an/the*, plurals, *this/that* | food and drink, family, colours, numbers, weather, places in a town | 3–4 | 9 x 9 | 4–8 | 3 |
| w2 | A1–A2 | present continuous, *can*, prepositions of place, *there is/are*, past of *be* | travel, shops, time, transport, daily routine, feelings | 4–5 | 10 x 10 | 6–10 | 2 |
| w3 | A2–B1 | past simple (regular and irregular), comparatives and superlatives, *going to*, countable/uncountable | nature, animals, jobs, health, money, directions | 5–6 | 11 x 11 | 8–12 | 2 |
| w4 | B1 | present perfect, first conditional, *should/must/have to*, common phrasal verbs | environment, technology, work, plans, opinions | 6–7 | 12 x 12 | 10–14 | 1 |
| w5 | B1–B2 | second conditional, passive, relative clauses, collocations, linking words | culture, science, history, media, describing change | 7–8 | 13 x 13 | 12–16 | 1 |

Every level in every world has at least one crossing. Levels 1 to 3 of world 1 teach the game: level 1 has one simple crossing, and levels 2 and 3 build up gently to one or two crossings. Only these three levels may have a blank that is not linked to the others. From level 4, all blanks are linked into one group.

## Sentences

- One idea per sentence. Natural, everyday English, in the present day.
- British or American spelling is fine, but be consistent inside one level. Prefer words that are the same in both (avoid *colour/color* as an answer).
- The sentence around a blank must make the answer the only good choice. Read it aloud with every option.
- Answers are one word, lower-case letters a–z only (no spaces, no apostrophes, no hyphens).
- Use the world's setting: bridges, rivers, markets, the traveller's journey. Not every sentence must be about bridges.
- Mix names from many cultures (see worlds.md).

## Distractors (FR-02)

- 2 or 3 distractors per blank (3 or 4 options in total).
- **Same length as the answer.** The slot boxes show the length, so a different length gives the answer away.
- **Crossing rule:** if the blank crosses another blank, every distractor must have a different letter from the answer in at least one crossing cell. The validator checks this.
- **No answer leak:** an answer must not appear as a plain word in any sentence of the same level. The validator checks this (`answer-leak`).
- **Similarity rises with the world:**
  - w1: distractors are clearly wrong by meaning (*tea / tie / toy*).
  - w2–w3: some are the right word class but the wrong meaning (*bridge / bright*).
  - w4–w5: near misses in grammar or collocation (*make / take* a photo; *since / until*).
- Never use offensive, scary or rude words, even as distractors.

## Explanations

- One explanation per distractor, at most 20 words, at A2 level or below (simpler than the sentence).
- Kind and useful: say why the word does not fit, not "Wrong!". Example: "Bright is an adjective. Here we need a noun."
- Do not reveal the answer in the explanation.

## Facts

- One fact per level, shown on the result screen. Follow the cultural rules in worlds.md.
- 1–2 sentences, at most 280 characters, at the level's CEFR or one band simpler.
- `fact.source` names the page and the site, for example "Victoria Falls Bridge, Encyclopaedia Britannica".

## Titles

- Short and warm, at most 60 characters: "Morning at the Lantern Bridge", "Rain on the Market Steps".

## Before you open a pull request

- [ ] `npm run content:validate` passes.
- [ ] Each sentence read aloud with every option: only one option fits.
- [ ] CEFR tag matches the hardest word or grammar point in the level.
- [ ] Respectful-language checklist in worlds.md is done.
- [ ] Review pack regenerated: `npm run content:review -- wN`.
