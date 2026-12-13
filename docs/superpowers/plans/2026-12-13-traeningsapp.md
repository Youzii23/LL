# Træningsapp Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** En iPhone-app (Expo Go) til styrketræning: onboarding → genereret program → træningsskærm med ét tryk pr. sæt, "Maskinen er optaget", automatiske vægte og fejring af rekorder.

**Architecture:** Al forretningslogik ligger som rene TypeScript-funktioner i `src/domain/` med Jest-tests. Tilstanden ligger i én zustand-store, der persisteres til AsyncStorage. Skærmene ligger i `app/` (expo-router) og kalder kun store og domænefunktioner.

**Tech Stack:** Expo SDK 58, React Native, TypeScript, expo-router, zustand, @react-native-async-storage/async-storage, expo-haptics, expo-audio, react-native-reanimated, jest-expo, @testing-library/react-native.

**Spec:** `docs/superpowers/specs/2026-12-13-traeningsapp-design.md`

## Global Constraints

- Expo SDK **58** (`expo@~58`), så den kører i den aktuelle Expo Go fra App Store. Installer native pakker med `npx expo install`, så versionerne passer til SDK'en.
- Ingen backend, intet login. Alle data gemmes lokalt via AsyncStorage.
- Al UI-tekst er på dansk. Enheden er kg, og decimaler vises med komma ("42,5 kg").
- Mørkt tema, én accentfarve (`#C6FF00`) på baggrunden `#0B0B0F`. Tryk-områder er mindst 64 pt høje.
- Haptik: let (`ImpactFeedbackStyle.Light`) ved tryk, `NotificationFeedbackType.Success` når pausen er slut, og en sekvens af 3× `Heavy` med 80 ms mellemrum ved rekord.
- Ved Task 1 slettes alt eksisterende indhold i repoet undtagen `docs/` og `.git/`.
- Domænefunktioner må ikke importere React eller React Native.

## Review Focus

1. **Appen bliver lukket midt i en træning** (iOS dræber den i baggrunden) → ved næste åbning fortsætter træningen præcis hvor den slap (aktiv session persisteres). Test i Task 7.
2. **"Optaget", når alle alternativer er fravalgt** → listen er tom, og UI viser "Ingen alternativer – spring øvelsen over?" i stedet for at gå ned. Test i Task 5 (tom liste) og Task 10 (tekst).
3. **Kropsvægtsøvelser (vægt 0)** → vægten bliver aldrig negativ eller større end 0, "for let" øger gentagelsesmålet i stedet, og visningen er "Kropsvægt × 12". Test i Task 4.
4. **Afrunding og formatering af vægt** → omregnede vægte rundes til øvelsens vægttrin, vises med dansk komma og bliver aldrig negative. Test i Task 4 og 5.
5. **For få tilgængelige øvelser efter fravalg/hensyn** → programmet får færre øvelser på dagen, aldrig dubletter og aldrig en øvelse med fravalgt udstyr. Test i Task 3.

---

## Filstruktur

```
app/                      expo-router-skærme
  _layout.tsx             Stack, mørkt tema, redirect til onboarding hvis ingen profil
  index.tsx               Hjem
  onboarding.tsx          5 spørgsmål → genererer program
  program.tsx             Se/rediger program
  workout.tsx             Træningsskærmen (kernen)
  summary.tsx             Opsummering efter træning
  history.tsx             Historik
  settings.tsx            Indstillinger
src/domain/
  types.ts                Alle delte typer
  exercises.ts            Øvelsesbibliotek (data)
  program.ts              generateProgram, alternativesFor
  progression.ts          startWeight, adjustWeight, nextSessionWeight, roundToStep, formatWeight
  substitute.ts           suggestSubstitutes
  records.ts              findRecord
  session.ts              Træningssession som ren reducer
src/state/store.ts        zustand-store + persist
src/ui/
  theme.ts                Farver, størrelser
  haptics.ts              tap(), restDone(), record()
  BigButton.tsx           Stor knap
  RestTimer.tsx           Nedtællingsring
  RecordCelebration.tsx   Konfetti-overlay
__tests__/                Jest-tests, én fil pr. domænemodul + skærmtests
```

---

### Task 1: Ryd repoet og opsæt Expo-projekt

**Files:**
- Delete: alt i rodmappen undtagen `docs/`, `.git/`
- Create: Expo-projekt (`package.json`, `app.json`, `tsconfig.json`, `babel.config.js` hvis skabelonen har den), `jest.config.js`, `README.md`, `app/_layout.tsx`, `app/index.tsx`, `__tests__/smoke.test.tsx`

**Interfaces:**
- Produces: `npm test` (jest-expo), `npx tsc --noEmit`, `npx expo start`

- [ ] **Step 1:** Slet det gamle indhold: `git rm -r -q -- . ':!docs'` og fjern derefter resterende ikke-sporede filer undtagen `docs/` og `.git/`.
- [ ] **Step 2:** Generer en Expo-app i en midlertidig mappe og kopier den ind: `npx create-expo-app@latest /tmp/scaffold --template blank-typescript`, og kopier så indholdet (uden `.git`) til repo-roden. Sæt `"name": "traeningsapp"` og i `app.json` `expo.name: "Træning"`, `slug: "traeningsapp"`, `userInterfaceStyle: "dark"`.
- [ ] **Step 3:** Installer: `npx expo install expo-router react-native-safe-area-context react-native-screens expo-linking expo-constants expo-status-bar @react-native-async-storage/async-storage expo-haptics expo-audio react-native-reanimated react-native-gesture-handler` og `npm i zustand` samt `npm i -D jest-expo jest @testing-library/react-native @types/jest`. Sæt `"main": "expo-router/entry"`, scripts `"test": "jest"`, `"typecheck": "tsc --noEmit"` og jest `preset: "jest-expo"`. Tilføj `scheme: "traeningsapp"` og `plugins: ["expo-router"]` i `app.json`.
- [ ] **Step 4: Skriv smoke-testen** `__tests__/smoke.test.tsx`: renderer `app/index.tsx` og forventer teksten `"Træning"`.
- [ ] **Step 5:** Lav `app/_layout.tsx` (Stack, header skjult, baggrund `#0B0B0F`) og `app/index.tsx` (viser "Træning"). Kør `npm test` → PASS, `npm run typecheck` → ingen fejl, `npx expo-doctor` → ingen fejl.
- [ ] **Step 6:** Skriv `README.md` på dansk: hvad appen er, og trin for trin hvordan den køres på iPhone: installer Node 20+, `git clone`, `npm install`, `npx expo start`, installer Expo Go fra App Store og scan QR-koden med kameraet (telefon og computer skal være på samme wifi; ellers `npx expo start --tunnel`).
- [ ] **Step 7: Commit** `git add -A && git commit -m "Erstat repo med Expo-projekt til træningsapp"`

---

### Task 2: Typer og øvelsesbibliotek

**Files:**
- Create: `src/domain/types.ts`, `src/domain/exercises.ts`
- Test: `__tests__/exercises.test.ts`

**Interfaces:**
- Produces (types.ts):
```ts
export type Goal = 'strength' | 'muscle' | 'general';
export type Experience = 'new' | 'some' | 'experienced';
export type Area = 'knee' | 'shoulder' | 'lowback' | 'wrist';
export type Equipment =
  | 'barbell' | 'dumbbell' | 'cable' | 'smith' | 'bench' | 'pullup_bar'
  | 'legpress' | 'hack_squat' | 'chestpress_machine' | 'shoulderpress_machine'
  | 'latpulldown' | 'seated_row' | 'leg_extension' | 'leg_curl' | 'pec_deck'
  | 'bodyweight';
export type Pattern =
  | 'squat' | 'hinge' | 'lunge' | 'horizontal_push' | 'vertical_push'
  | 'horizontal_pull' | 'vertical_pull' | 'knee_extension' | 'knee_flexion'
  | 'chest_fly' | 'biceps' | 'triceps' | 'lateral_raise' | 'calves' | 'core';
export interface Exercise {
  id: string; name: string; pattern: Pattern; muscle: string;
  equipment: Equipment[];      // alt skal være til stede
  loads: Area[];               // belaster disse områder
  step: number;                // vægttrin i kg; 0 = kropsvægt
  factor: number;              // relativ styrke inden for pattern (>0)
  compound: boolean; beginnerFriendly: boolean;
  start: Record<Experience, number>; // startvægt i kg (0 ved kropsvægt)
}
export interface Profile { goal: Goal; experience: Experience; daysPerWeek: 2|3|4|5|6; minutes: 30|45|60|90; avoid: Area[] }
export interface PlannedExercise { exerciseId: string; sets: number; repMin: number; repMax: number; restSec: number }
export interface ProgramDay { id: string; name: string; exercises: PlannedExercise[] }
export interface Program { days: ProgramDay[] }
export type Feedback = 'ok' | 'light' | 'heavy';
export interface SetLog { exerciseId: string; weight: number; reps: number; feedback: Feedback; at: number }
export interface ExerciseState { weight: number; repTarget?: number; heavyStreak: number }
export interface Workout { id: string; dayId: string; startedAt: number; endedAt: number; sets: SetLog[] }
```
- Produces (exercises.ts): `export const EXERCISES: Exercise[]`, `export function getExercise(id: string): Exercise` (kaster ved ukendt id).

- [ ] **Step 1: Skriv tests** i `__tests__/exercises.test.ts`:
  - `ids are unique`
  - `every exercise has factor > 0, step >= 0, and step === 0 iff equipment includes 'bodyweight' only`
  - `every pattern has at least 2 exercises with different equipment` (så "Optaget" altid har et alternativ i et fuldt center)
  - `every pattern has at least one beginnerFriendly exercise`
  - `library has between 60 and 80 exercises`
  - `getExercise('unknown') throws`
- [ ] **Step 2:** Kør `npx jest __tests__/exercises.test.ts` → FAIL (modulet findes ikke).
- [ ] **Step 3:** Skriv `types.ts` som ovenfor og `exercises.ts` med 60–80 øvelser og danske navne (fx "Bænkpres", "Brystpres i maskine", "Lat pulldown"). Vægttrin: stang/smith 2,5; håndvægte 2; maskiner/kabel 5; kropsvægt 0. `factor` sættes i forhold til den mest belastende øvelse i samme pattern (= 1,0); fx bænkpres 1,0, brystpres i maskine 1,1, håndvægtspres 0,4 (pr. håndvægt). Startvægte er konservative (ny ≈ 30–40 % af "some").
- [ ] **Step 4:** Kør testen → PASS.
- [ ] **Step 5: Commit** `git commit -m "Tilføj typer og øvelsesbibliotek"`

---

### Task 3: Programgenerering

**Files:**
- Create: `src/domain/program.ts`
- Test: `__tests__/program.test.ts`

**Interfaces:**
- Consumes: `Profile`, `Program`, `Equipment`, `EXERCISES`, `getExercise`
- Produces:
  - `generateProgram(profile: Profile, excluded: Equipment[]): Program`
  - `isAvailable(ex: Exercise, excluded: Equipment[], avoid: Area[]): boolean`
  - `alternativesFor(exerciseId: string, excluded: Equipment[], avoid: Area[]): string[]` (samme pattern, tilgængelige, minus øvelsen selv; bruges i programredigering)
  - `DOSE: Record<Goal, { sets: number; repMin: number; repMax: number; restSec: number }>`

Regler fra spec:
- Opdeling: 2–3 dage → helkrop A/B (A, B, A …); 4 → Overkrop A, Underkrop A, Overkrop B, Underkrop B; 5–6 → Push, Pull, Ben (gentages).
- Antal øvelser: 30→4, 45→5, 60→6, 90→8.
- DOSE: strength 4×4–6, 150 s; muscle 3×8–12, 90 s; general 3×10–15, 60 s.
- Hver dagsskabelon er en prioriteret liste af patterns (compound først). Der vælges én øvelse pr. pattern i rækkefølge, indtil antallet er nået. Patterns uden tilgængelig øvelse springes over.
- Valg pr. pattern: `new` foretrækker `beginnerFriendly`, `experienced` foretrækker frie vægte (barbell/dumbbell). Variant A og B vælger forskellige øvelser for samme pattern, når det kan lade sig gøre. Ingen dubletter på samme dag.
- `bodyweight` kan aldrig være fravalgt.

- [ ] **Step 1: Skriv tests:**
  - `3 days → 3 days named Helkrop A, Helkrop B, Helkrop A`
  - `4 days → Overkrop A, Underkrop A, Overkrop B, Underkrop B`
  - `5 days → Push, Pull, Ben, Push, Pull`
  - `45 min → 5 exercises per day` (med fuldt center)
  - `strength dose is 4 sets 4–6 reps 150 s on every planned exercise`
  - `avoid ['knee'] → no exercise with loads including 'knee'`
  - `excluded ['barbell','smith'] → no exercise requiring them`
  - `no duplicate exerciseId within a day` (kør for alle kombinationer af daysPerWeek × minutes)
  - `heavy exclusion (all machines + barbell + cable excluded) → fewer exercises, still no duplicates, no crash`
  - `new experience → first exercise of each day is beginnerFriendly`
  - `alternativesFor excludes itself and unavailable exercises`
- [ ] **Step 2:** Kør → FAIL.
- [ ] **Step 3:** Implementer. Valget er deterministisk (ingen tilfældighed), så testene er stabile.
- [ ] **Step 4:** Kør → PASS.
- [ ] **Step 5: Commit** `git commit -m "Tilføj programgenerering"`

---

### Task 4: Vægte og progression

**Files:**
- Create: `src/domain/progression.ts`
- Test: `__tests__/progression.test.ts`

**Interfaces:**
- Produces:
  - `roundToStep(weight: number, step: number): number` (nærmeste trin, min 0; step 0 → 0)
  - `formatWeight(weight: number, step: number): string` → `"42,5 kg"`, `"40 kg"`, `"Kropsvægt"` når step 0
  - `startWeight(ex: Exercise, experience: Experience): number`
  - `adjustWeight(weight: number, feedback: Feedback, ex: Exercise): number` (inden for sessionen)
  - `adjustRepTarget(repTarget: number, feedback: Feedback, planned: PlannedExercise): number` (kun kropsvægt; ±2, holdt inden for repMin…repMax+10)
  - `nextSessionState(prev: ExerciseState, sessionSets: SetLog[], planned: PlannedExercise, ex: Exercise): ExerciseState`

Regler: `adjustWeight` → light +step, heavy −step (min 0), ok uændret. `nextSessionState`: udgangspunktet er vægten fra sidste sæt i sessionen. Hvis alle sæt har reps ≥ repMax og ingen er 'heavy' → +step. Hvis sessionen indeholder 'heavy' → heavyStreak+1, ellers 0. Ved heavyStreak 2 → −step og streak nulstilles. Ved kropsvægt er vægten altid 0, og repTarget bruges i stedet.

- [ ] **Step 1: Skriv tests:**
  - `roundToStep(43.1, 2.5) === 42.5`, `roundToStep(-3, 2.5) === 0`, `roundToStep(17, 0) === 0`
  - `formatWeight(42.5, 2.5) === '42,5 kg'`, `formatWeight(40, 5) === '40 kg'`, `formatWeight(0, 0) === 'Kropsvægt'`
  - `adjustWeight(2.5, 'heavy', bar) === 0` og aldrig negativ
  - `adjustWeight(0, 'light', pushup) === 0` (kropsvægt)
  - `adjustRepTarget(12, 'light', planned{repMin:8,repMax:12}) === 14`
  - `all sets at repMax and no heavy → weight +step`
  - `one heavy session → same weight, heavyStreak 1; two in a row → −step, heavyStreak 0`
  - `startWeight returns ex.start[experience] rounded to step`
- [ ] **Step 2:** Kør → FAIL. **Step 3:** Implementer. **Step 4:** Kør → PASS.
- [ ] **Step 5: Commit** `git commit -m "Tilføj vægtvalg og progression"`

---

### Task 5: "Maskinen er optaget": erstatninger

**Files:**
- Create: `src/domain/substitute.ts`
- Test: `__tests__/substitute.test.ts`

**Interfaces:**
- Consumes: `getExercise`, `isAvailable`, `roundToStep`, `ExerciseState`
- Produces:
```ts
export interface Suggestion { exerciseId: string; weight: number }
export function suggestSubstitutes(
  fromId: string, currentWeight: number, excluded: Equipment[], avoid: Area[],
  states: Record<string, ExerciseState>, exclude?: string[] // fx øvelser der allerede er i dagens program
): Suggestion[]
```
Regler: kun samme `pattern`, tilgængelige og ikke `fromId` eller `exclude`. Sortering: samme `muscle` først, derefter mindste |factor − from.factor|, og til sidst navn. Højst 3. Vægt = `states[id].weight`, hvis den findes, ellers `roundToStep(currentWeight * to.factor / from.factor, to.step)`.

- [ ] **Step 1: Skriv tests:**
  - `returns at most 3, all same pattern, never fromId`
  - `uses own history weight when present`
  - `converts weight by factor and rounds to target step` (konkrete tal fra biblioteket, fx bænkpres 60 kg → brystpres i maskine = 65 kg ved factor 1,1 og step 5)
  - `excluded equipment never suggested`
  - `returns [] when every alternative is excluded` (Review Focus 2)
  - `bodyweight target → weight 0`
- [ ] **Step 2:** FAIL. **Step 3:** Implementer. **Step 4:** PASS.
- [ ] **Step 5: Commit** `git commit -m "Tilføj forslag til erstatningsøvelser"`

---

### Task 6: Rekorder

**Files:**
- Create: `src/domain/records.ts`
- Test: `__tests__/records.test.ts`

**Interfaces:**
- Produces:
```ts
export interface RecordHit { exerciseId: string; weight: number; reps: number; deltaKg: number; deltaReps: number }
export function findRecord(set: SetLog, history: SetLog[]): RecordHit | null // history = alle tidligere sæt for samme øvelse
```
Regler fra spec: ingen historik → null. Rekord, hvis (weight > max vægt nogensinde ved reps ≥ set.reps), eller (reps > max reps nogensinde ved weight ≥ set.weight). `deltaKg` = set.weight − tidligere bedste vægt ved ≥ samme reps (0 hvis ingen), og `deltaReps` tilsvarende.

- [ ] **Step 1: Skriv tests:**
  - `first ever set is not a record`
  - `heavier at same reps → record, deltaKg 2.5`
  - `more reps at same weight → record, deltaReps 2`
  - `heavier but fewer reps than any previous set at that weight-or-more → record only if no prior set had ≥ reps at ≥ weight` (fx tidligere 40×8; nu 42,5×6 → rekord; tidligere 45×6 og 40×8, nu 42,5×6 → ikke rekord)
  - `equal to previous best → not a record`
- [ ] **Step 2:** FAIL. **Step 3:** Implementer. **Step 4:** PASS.
- [ ] **Step 5: Commit** `git commit -m "Tilføj rekordregistrering"`

---

### Task 7: Træningssession (ren reducer) og store

**Files:**
- Create: `src/domain/session.ts`, `src/state/store.ts`
- Test: `__tests__/session.test.ts`, `__tests__/store.test.ts`

**Interfaces:**
- Produces (session.ts):
```ts
export interface SessionItem { exerciseId: string; planned: PlannedExercise; weight: number; repTarget: number }
export interface Session {
  dayId: string; startedAt: number; items: SessionItem[];
  index: number; setIndex: number; logs: SetLog[];
  phase: 'set' | 'rest' | 'done'; restEndsAt: number | null;
}
export type SessionAction =
  | { type: 'complete'; feedback: Feedback; reps?: number; now: number }
  | { type: 'endRest' }
  | { type: 'swap'; exerciseId: string; weight: number }
  | { type: 'skipExercise' }
  | { type: 'finish' };
export function startSession(day: ProgramDay, states: Record<string, ExerciseState>, experience: Experience, now: number): Session
export function reduceSession(s: Session, a: SessionAction): Session
export function currentItem(s: Session): SessionItem | null
```
  `complete`: logger sættet (reps = a.reps ?? item.repTarget), justerer vægten/repTarget for resten af øvelsen via `adjustWeight`/`adjustRepTarget`, og går til 'rest' med `restEndsAt = now + restSec*1000`. Er det sidste sæt i sidste øvelse → 'done'. `endRest` → næste sæt eller næste øvelse. `swap` erstatter den aktuelle øvelses exerciseId/vægt, så de sæt, der allerede er lavet, forbliver logget. `repTarget` starter på `planned.repMax` for kropsvægt og ellers `planned.repMin`.

- Produces (store.ts): `useStore` (zustand + `persist` med AsyncStorage, key `"traening-v1"`) med state `{ profile: Profile | null; program: Program | null; excluded: Equipment[]; states: Record<string, ExerciseState>; workouts: Workout[]; session: Session | null; nextDayIndex: number; sound: boolean }` og actions:
  `completeOnboarding(p: Profile)`, `setProgram(p: Program)`, `excludeEquipment(e: Equipment)`, `includeEquipment(e: Equipment)`, `startWorkout(now: number)`, `dispatch(a: SessionAction): RecordHit | null` (returnerer rekord ved 'complete'), `swapAlways(fromId: string, toId: string)` (ændrer programmet), `finishWorkout(now: number): Workout` (gemmer workout, opdaterer `states` via `nextSessionState`, rydder session og øger nextDayIndex), `setSound(on: boolean)`, `resetAll()`.

- [ ] **Step 1: Skriv session-tests:**
  - `complete on non-last set → phase rest, restEndsAt = now + restSec*1000, setIndex unchanged until endRest`
  - `endRest advances setIndex, then index after last set`
  - `complete 'light' raises weight for next set by step`
  - `last set of last exercise → phase done`
  - `swap keeps previous logs and changes current exerciseId and weight`
  - `skipExercise moves to next exercise; on last → done`
  - `bodyweight item: complete 'light' raises repTarget by 2`
- [ ] **Step 2: Skriv store-tests** (AsyncStorage-mock: `jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'))`):
  - `completeOnboarding generates program`
  - `dispatch complete returns RecordHit when beating history`
  - `finishWorkout appends workout, updates states, clears session, advances nextDayIndex modulo days`
  - `active session survives rehydrate` (skriv state, genskab store fra storage, forvent samme `session.index/setIndex`; Review Focus 1)
  - `excludeEquipment('bodyweight') is ignored`
- [ ] **Step 3:** Kør → FAIL. **Step 4:** Implementer. **Step 5:** Kør → PASS.
- [ ] **Step 6: Commit** `git commit -m "Tilføj træningssession og persistent store"`

---

### Task 8: Tema, haptik og onboarding

**Files:**
- Create: `src/ui/theme.ts`, `src/ui/haptics.ts`, `src/ui/BigButton.tsx`, `app/onboarding.tsx`
- Modify: `app/_layout.tsx` (redirect til `/onboarding`, når `profile === null`; vent på rehydrering)
- Test: `__tests__/onboarding.test.tsx`

**Interfaces:**
- Produces: `theme = { bg:'#0B0B0F', surface:'#17171F', accent:'#C6FF00', text:'#FFFFFF', muted:'#8A8A99', danger:'#FF4D4D', minTap: 64 }`; `haptics.tap()`, `haptics.restDone()`, `haptics.record()`; `<BigButton label onPress variant?: 'primary'|'ghost'|'danger' />`

Spørgsmål og svar (præcis tekst):
1. "Hvad er dit mål?" → Blive stærkere / Bygge muskler / Generel form
2. "Hvor erfaren er du?" → Ny / Et par år / Erfaren
3. "Hvor mange dage om ugen?" → 2 3 4 5 6
4. "Hvor lang tid pr. gang?" → 30 / 45 / 60 / 90 min
5. "Noget vi skal tage hensyn til?" (flere valg) → Knæ / Skulder / Lænd / Albue/håndled + knapper "Spring over" og "Færdig"

Ét spørgsmål pr. skærm. Et tryk på et svar går videre med det samme (undtagen spørgsmål 5). Til sidst `completeOnboarding` → `router.replace('/program')`.

- [ ] **Step 1: Skriv test:** tryk "Bygge muskler", "Et par år", "3", "60 min", "Færdig" → store har `profile` `{goal:'muscle', experience:'some', daysPerWeek:3, minutes:60, avoid:[]}`, og programmet har 3 dage.
- [ ] **Step 2:** FAIL. **Step 3:** Implementer. **Step 4:** PASS.
- [ ] **Step 5: Commit** `git commit -m "Tilføj onboarding og tema"`

---

### Task 9: Hjem og programredigering

**Files:**
- Create: `app/program.tsx`
- Modify: `app/index.tsx`
- Test: `__tests__/program-screen.test.tsx`

Hjem: overskrift med dagens navn (`program.days[nextDayIndex]`), en liste over øvelsesnavne, en stor "Start træning"-knap (→ `startWorkout`, `/workout`). Er der en aktiv session, står der "Fortsæt træning" i stedet. Øverst vises ugens fremdrift som prikker (antal workouts siden mandag ud af `daysPerWeek`). Små links: Program, Historik, Indstillinger.

Program: dagene som sektioner. For hver øvelse: navn, "3 × 8–12" og knapperne Byt (viser `alternativesFor` i et ark), Fjern og ↑/↓ til rækkefølgen. "+ Tilføj øvelse" pr. dag viser alle tilgængelige øvelser grupperet efter muskelgruppe. Ændringer gemmes via `setProgram`. (Ombytning med ↑/↓ i stedet for træk-og-slip er mit valg: det er enklere og lige så hurtigt med få øvelser.)

- [ ] **Step 1: Skriv tests:** `Byt on first exercise shows alternatives and selecting one updates program`; `Fjern removes exercise`; `↓ moves exercise one down`; `home shows "Fortsæt træning" when session exists`.
- [ ] **Step 2:** FAIL. **Step 3:** Implementer. **Step 4:** PASS.
- [ ] **Step 5: Commit** `git commit -m "Tilføj hjem og programredigering"`

---

### Task 10: Træningsskærmen, pausetimer, "Optaget" og rekordfejring

**Files:**
- Create: `app/workout.tsx`, `app/summary.tsx`, `src/ui/RestTimer.tsx`, `src/ui/RecordCelebration.tsx`, `assets/record.mp3` (kort, royaltyfri lyd, genereret lokalt, fx en 0,4 s syntetiseret stigende tone via ffmpeg/sox, hvis det er tilgængeligt; ellers springes lyden over, og det noteres i README)
- Test: `__tests__/workout.test.tsx`

Layout (fra spec): øvelsesnavn + "sæt 2 af 3" · stort `formatWeight × reps` · `BigButton` "✓ FÆRDIG" · links "for let" / "for tungt" · "⛔ Maskinen er optaget" (danger-ghost) · "Spring øvelse over" og "Afslut" (små).

Adfærd:
- ✓/for let/for tungt → `haptics.tap()`, `dispatch({type:'complete', feedback, now: Date.now()})`. Returneres en `RecordHit` → vis `RecordCelebration` (konfetti med reanimated, "NY REKORD", "45 kg × 8 (+2,5 kg)" eller "(+2 reps)", `haptics.record()`, lyd hvis `sound`; luk ved tryk eller efter 2000 ms). Saml rekorder i en liste til opsummeringen.
- Findes der ingen `states[exerciseId]` for øvelsen (første gang), vises et lille mærke "Find din vægt" over vægten på første sæt.
- Tryk på reps-tallet åbner en simpel vælger (repMin−4 … repMax+6), og det valgte tal sendes som `reps` ved næste complete.
- Phase 'rest' → `RestTimer` med ring og sekunder, beregnet ud fra `restEndsAt` (så den er korrekt efter genåbning). Ved 0 → `haptics.restDone()` + `endRest`. Knappen "Spring pause over" → `endRest`.
- "Optaget" → et ark med `suggestSubstitutes(...)` (exclude = øvelser i dagens session). Hvert forslag: navn, vægt, "Vælg" (→ `dispatch swap`), "Altid" (→ swap + `swapAlways`) og "Har vi ikke" (→ `excludeEquipment` for det udstyr på øvelsen, som ikke er `bodyweight`; listen genberegnes). Er listen tom: "Ingen alternativer – spring øvelsen over?" med en knap til det.
- Phase 'done' eller "Afslut" → `finishWorkout` → `/summary` med varighed (min), antal sæt, samlet løftet vægt (Σ weight×reps) og et kort pr. rekord. Knappen "Færdig" → hjem.

- [ ] **Step 1: Skriv tests** (mock `expo-haptics`, `expo-audio`; fake timers):
  - `tapping ✓ logs set and shows rest timer`
  - `rest timer reaching 0 calls haptics.restDone and shows next set`
  - `"Maskinen er optaget" lists suggestions; Vælg changes exercise name on screen`
  - `"Har vi ikke" removes suggestion and persists exclusion`
  - `empty suggestions shows "Ingen alternativer – spring øvelsen over?"` (Review Focus 2)
  - `beating history shows "NY REKORD"` (seed store med et tidligere sæt)
  - `finishing navigates to summary showing set count`
- [ ] **Step 2:** FAIL. **Step 3:** Implementer. **Step 4:** PASS.
- [ ] **Step 5: Commit** `git commit -m "Tilføj træningsskærm, Optaget-knap og rekordfejring"`

---

### Task 11: Historik og indstillinger

**Files:**
- Create: `app/history.tsx`, `app/settings.tsx`
- Test: `__tests__/history-settings.test.tsx`

Historik: workouts nyeste først ("Lør 12. dec · Helkrop A · 48 min · 18 sæt"). Tryk folder øvelserne ud med sæt; et tryk på en øvelse viser de seneste 10 sæt og rekorden (bedste vægt × reps). Tom tilstand: "Ingen træninger endnu".
Indstillinger: lyd ved rekord (switch), en liste over fravalgt udstyr med "Fortryd" (→ `includeEquipment`) med danske udstyrsnavne, "Lav nyt program" (→ onboarding) og "Slet alle data" (bekræftelsesdialog → `resetAll`).

- [ ] **Step 1: Skriv tests:** `history lists workouts newest first`; `empty history text`; `Fortryd removes equipment from excluded`; `sound switch toggles store.sound`.
- [ ] **Step 2:** FAIL. **Step 3:** Implementer. **Step 4:** PASS.
- [ ] **Step 5:** Fuld verifikation: `npm test` (alt grønt), `npm run typecheck` og `npx expo-doctor`, og `npx expo export --platform ios` skal bygge uden fejl.
- [ ] **Step 6: Commit** `git commit -m "Tilføj historik og indstillinger"`
