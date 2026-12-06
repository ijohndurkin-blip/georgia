# 🌱 Sprout's Learning Garden

An adaptive, SEN-friendly learning game for a Year 3 class working at around Year 2 level (ADHD, autism and PDA profiles common). Built from Georgia's brief.

Children help **Sprout**, a friendly Brussels sprout, look after a magical garden. Short "widget-style" activities cover literacy, phonics, maths and science, with brain breaks, coins to spend on outfits and worlds, and a PIN-protected teacher area.

It is currently **Christmas themed**. Switch it to *Everyday* in **Teacher area → Settings & privacy**.

---

## How the brief is met

| Georgia asked for | What the game does |
|---|---|
| Short, simple activities with minimal writing | Rounds of 3–5 questions, set by the child's focus length. Children tap and build; nobody types. |
| No losing, no "wrong". Keep trying until it's right | The game never says "wrong". A "not yet" answer gently fades and Sprout encourages another go. Each miss adds more help: a hint, then a choice taken away, then "let's do it together" with the answer glowing. Every child finishes every question. |
| Clear learning objectives for each lesson | Every activity opens with **"🎯 We are learning to…"**. The objective stays on screen and is repeated on the celebration screen. |
| Lots of visuals, creative, physical | Base-ten blocks, ten frames, number lines, coins and shapes. The noun phrase picture changes as describing words are added. Optional 🤸 "Move it" prompts and a Move & learn break. |
| Children don't remember what similes and conjunctions are | Every activity starts with a **"Remember" card** that re-teaches the skill visually. It can be reopened at any time with 📘. |
| They love word banks | Literacy is built from colour-coded word banks: sentence builder, noun phrase painter and diary builder. |
| Sentence work, punctuation and grammar | Covered by capital letters, full stops, ? and !, expanded noun phrases, similes, subordinating conjunctions and past-tense diary writing. |
| Literacy Counts: *The Night Gardener* | Literacy content follows the Y2 diary unit: feelings and actions, similes, conjunctions and noun phrases. All sentences are original, not quoted from the book. |
| White Rose maths and science | Y2 blocks: place value, addition and subtraction, multiplication, money and shape. Y2 science: plants, living things, materials and animals. |
| Read Write Inc. phonics | Sounds are organised by RWI Set 1, Set 2 and Set 3, with real and nonsense words. |
| Coins to spend on skins and worlds | Coins are earned per round, with a "never-give-up" bonus for persistence. The shop sells 8 hats, 5 extras, 6 colours and 6 worlds. |
| Character doing silly dances, standard English | Sprout dances on every success and when tapped. All speech is in standard British English, using a natural AI voice (OpenAI text-to-speech) with the device's own voice as a fallback. |
| Brain breaks, breathing and regulation | A feelings check-in opens each session. Three breathing exercises, silly moves, Move & learn and a calm corner are always one tap away. Breaks are offered after a set number of rounds, or after tricky questions, but never forced. |
| PDA-friendly | Low-demand, invitational language ("Which one do you fancy? You choose!"). Choices everywhere, with a "Pick something else" option. |
| Adaptive, not one-size-fits-all | See *Adaptive engine* below. |
| Teacher questionnaire to build a profile | 13 quick questions: working levels, RWI set, focus length, demand sensitivity, sensory needs, read-aloud, button size, calming strategies and interests. |
| Teacher sees each child's progress | Class overview, per-child report, how each child learns best, next steps, check-ins, saved diary sentences and a CSV export. |
| Full National Curriculum, for Ofsted | A **curriculum map** page links every activity to NC statements and scheme blocks. |
| GDPR | Nicknames only and no diagnoses. All profiles and progress stay on the device: no accounts, no cookies, no tracking. Data can be exported and deleted. With the AI voice on, only the sentence Sprout says is sent to OpenAI, never children's names or progress. The teacher can switch to the device voice to keep everything on the device. |

## Adaptive engine (`js/adaptive.js`)

- **Level per objective.** Each objective starts at the level the teacher chose (Year 1 / Year 2 / Year 3). Three right-first-time answers in a row move it up a level. Repeated struggle moves it down a level. The level changes the number range, the number of choices, sentence length and question type.
- **Mastery per objective.** A moving average of how independently each question was solved. It shows the child as plants growing in **My Garden**, from seed to sprout to bush to topiary animal (a nod to *The Night Gardener*). The teacher sees Emerging, Developing, Secure or Confident.
- **How the child learns best.** Each question is shown as 👀 **Pictures**, 👂 **Listening** or ✋ **Hands-on** building. The engine tracks which way the child succeeds most and leans towards it, while still sometimes trying the others. The teacher report shows the result.
- **Pacing.** Rounds have 3, 4 or 5 questions depending on the focus length in the profile. A brain break is offered after a set number of rounds, or straight away after two tough questions.

## Activities (20)

- **Story Garden (literacy):** Sentence Builder · End It! (. ? !) · Noun Phrase Painter · Simile Snow Globe · Joining Bridge (when/if/that/because) · Diary Builder
- **Sound Workshop (phonics):** Sound Spotter · Word Builder · Real or Nonsense?
- **Number Workshop (maths):** Tens and Ones · Number Bond Frames · Greater or Less? · Number Line Hops · Equal Sacks · Toy Shop Money · Shape Spotter
- **Science Greenhouse:** Grow a Plant · Living or Not? · Material Detectives · Animal Families & Homes

This is a first slice of the curriculum, chosen for the class's current priorities. Each activity is a single entry in `js/content/*.js`, so new objectives are quick to add.

## Running it

It is a static site with no build step and no dependencies.

- **Vercel:** import the GitHub repo, set the framework preset to **Other** and leave the build command empty. The output directory is the repo root. `vercel.json` adds security headers.
- **Locally:** run any static server from the repo folder, for example `npx serve .` or `python3 -m http.server`, then open the address it prints.

### Sprout's AI voice (OpenAI text-to-speech)

1. In Vercel, go to **Project → Settings → Environment Variables** and add `OPENAI_API_KEY` with your OpenAI key. Redeploy afterwards.
2. That's it. The game asks `/api/tts` (`api/tts.js`, a Vercel function) for each sentence. It uses `gpt-4o-mini-tts`, the **Sage** voice and the Sprout instructions, and returns an MP3.
3. Vercel's CDN caches each sentence for a year, so each one is generated and paid for once, however many children hear it.
4. Optional environment variables: `OPENAI_TTS_VOICE` (default `sage`) and `OPENAI_TTS_SPEED` (default `1`). After changing the voice, bump `TTS_VERSION` in `js/speech.js` so the cached clips refresh.
5. **Set a monthly spending limit in your OpenAI account.** The voice endpoint is public, so anyone who finds the site could use it.

If the key is missing or the internet is down, the game falls back to the device voice automatically. Teachers can choose the voice in **Settings & privacy**, which also has a **Test voice** button.

For the school rollout, consider pre-generating all the fixed lines as MP3 files, so no text is sent to OpenAI while children are playing.

**First use:** tap **Teacher set-up**, create a 4-digit PIN and add a child. Or tap **Just have a look (guest)**.

## Files

```
index.html            page shell
css/styles.css        all styling (Lexend font, self-hosted in assets/fonts, SIL OFL)
js/app.js             entry point
js/engine.js          runs an activity: objective → questions → help → celebration
js/adaptive.js        levels, mastery, learning-mode tracking, suggestions
js/items.js           reusable question types (choose, order, sort)
js/toolkit.js         "Remember" cards
js/content/*.js       literacy, phonics, maths, science content
js/screens/*.js       child screens, brain breaks, shop, teacher area
js/character.js       Sprout (SVG), outfits, dances, shop catalogue
js/store.js           local-only storage
js/speech.js          read-aloud: AI voice with device-voice fallback
api/tts.js            Vercel function: OpenAI text-to-speech (key stays on the server)
assets/site/          screenshots and Sprout picture used on learn2u.co.uk
website/              paste-ready WordPress content for learn2u.co.uk (not deployed)
```
