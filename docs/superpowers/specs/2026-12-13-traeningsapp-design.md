# Træningsapp: design

Dato: 2026-12-13 · Status: godkendt

## Formål og hvorfor

En iPhone-app til styrketræning i fitnesscenter, der er **nem, hurtig og fed at bruge**.
De fleste træningsapps føles som administration: formularer, lange øvelseslister og
vægte, du selv skal regne ud. Denne app skal føles som en træningsmakker, du bruger med
én hånd mellem sættene.

Det, der gør den anderledes:

1. **Skærmen i centret er kernen.** Den viser næste sæt med den vægt, du skal tage, og har én stor knap.
2. **Knappen "Maskinen er optaget"** udskifter øvelsen med en tilsvarende med det samme og omregner vægten.
3. **Appen lærer dit center at kende.** Trykker du "har vi ikke" på et forslag, kommer det aldrig igen.
4. **Vægtene vælges automatisk.** Du skal ikke huske tal. Du trykker bare "for let" eller "for tungt".
5. **Energi og fejring:** vibration, og en fejring på hele skærmen, når du slår en rekord.

Brugeren er ejeren selv: en person, der styrketræner i et almindeligt fitnesscenter
og bruger iPhone.

## Mål

- Fra appen åbnes til første sæt er i gang: under 5 sekunder (når programmet findes).
- At registrere et sæt kræver ét tryk.
- Onboarding fra start til færdigt program: under 1 minut.
- "Optaget" giver en brugbar erstatning på ét tryk.

## Ikke-mål (v1)

- Login, konti, cloud-synk og deling med andre.
- Kost, kalorier, cardio-tracking og Apple Health-integration.
- Avancerede grafer og statistik (v1 har en simpel historik).
- Apple Watch.
- Udgivelse i App Store (v1 køres via Expo Go / udviklingsbuild).

## Anti-mål (ting, der gør appen til en fiasko, selvom den teknisk virker)

- At brugeren skal taste tal under træningen for at komme videre.
- At "Optaget" foreslår udstyr, som brugeren allerede har afvist.
- Formularer eller skærme med mange valg midt i en træning.
- At appen føles grå og stille som en regnearks-logbog.

## Begrænsninger

- **Platform: iPhone.** Det er grunden til, at det er en native app. iOS lader ikke web-apps vibrere.
- **Teknik: React Native med Expo (TypeScript).** Haptik via `expo-haptics`, lyd via `expo-audio`.
- **Ingen backend.** Alle data gemmes lokalt på telefonen (AsyncStorage eller SQLite).
- **Sprog: dansk UI, kg som enhed.**
- **Repoet:** brugeren har bedt om, at alt eksisterende indhold (RoSy-designsystemet) slettes
  og erstattes af appen. Kun `docs/` beholdes. Det gamle indhold kan hentes i git-historikken.

## Tilgange, der blev overvejet

| Tilgang | Fordele | Ulemper |
|---|---|---|
| A. Web-app (PWA) på hjemmeskærmen | Hurtigst at bygge, ingen App Store | **Ingen vibration på iPhone** |
| **B. Expo / React Native (valgt)** | Rigtig haptik på iPhone, føles native | Mere opsætning; køres via Expo Go/TestFlight |
| C. Swift/SwiftUI | Bedste iOS-fornemmelse | Kræver Mac + Xcode at bygge; langsommere at iterere her |

**Valgt: B.** Brugeren har iPhone, og vibration og fejring er en central del af "fed at bruge".
C blev fravalgt, fordi den kræver en Mac til hvert build.

## Det, brugeren har besluttet

- Fokus på brugen i centret, med "maskinen er optaget"-knappen som det særlige.
- Udstyr: start med et standardudvalg fra et almindeligt center, og lær undervejs ("har vi ikke").
- Programmet sammensættes i appen ud fra onboarding-spørgsmål (mål osv.) og kan rettes bagefter.
- Fornemmelse: energi, vibration og fejring, når man slår en rekord.
- iPhone.

## Design

### 1. Onboarding (første gang appen åbnes)

Ét spørgsmål pr. skærm, store knapper, ét tryk pr. svar:

1. **Mål:** Blive stærkere / Bygge muskler / Generel form
2. **Erfaring:** Ny / Et par år / Erfaren
3. **Dage om ugen:** 2, 3, 4, 5, 6
4. **Tid pr. gang:** 30 / 45 / 60 / 90 min
5. **Hensyn (kan springes over, flere valg):** Knæ, Skulder, Lænd, Albue/håndled

Derefter genereres programmet og vises.

### 2. Programgenerering

- **Opdeling ud fra dage:** 2–3 dage → helkrop (A/B skiftevis); 4 → over/underkrop ×2;
  5–6 → push/pull/ben.
- **Antal øvelser ud fra tid:** 30 min ≈ 4, 45 ≈ 5, 60 ≈ 6, 90 ≈ 8.
- **Sæt, gentagelser og pause ud fra mål:**
  - Styrke: 4 × 4–6, pause 150 s (store øvelser først)
  - Muskler: 3 × 8–12, pause 90 s
  - Generel form: 3 × 10–15, pause 60 s
- **Erfaring:** "Ny" foretrækker maskiner og enkle øvelser, mens "Erfaren" får flere frie vægte.
- **Hensyn:** øvelser, der er markeret som belastende for det valgte område, bliver fravalgt.
- Programmet kan bagefter redigeres: byt en øvelse (viser alternativer for samme muskelgruppe),
  tilføj, fjern og træk i en ny rækkefølge.

### 3. Øvelsesbibliotek og udstyr

Et indbygget bibliotek (~60–80 øvelser) dækker det udstyr, der findes i et almindeligt center:
vægtstang/rack, håndvægte, kabeltræk, smithmaskine, bænke og de typiske maskiner (benpres,
brystpres, lat pulldown, siddende roning, leg extension/curl, skulderpres osv.) samt kropsvægt.

Hver øvelse har:
- `muskelgruppe` (primær) og `bevægelsesmønster` (fx vandret pres, lodret træk, knæbøj)
- `udstyr`
- `belaster` (liste over områder fra hensynslisten)
- `vægttrin` (fx 2,5 kg for stang, 2 kg for håndvægte, 5 kg for maskiner)
- `relativ_faktor`: en omtrentlig styrkefaktor inden for bevægelsesmønsteret, som bruges
  til at omregne vægten ved udskiftning

**Læring:** "Har vi ikke" markerer *udstyret* (ikke kun øvelsen) som fraværende, og alle
øvelser med det udstyr fravælges fremover. Brugeren kan fortryde det under Indstillinger.

### 4. Træningsskærmen (kernen)

```
┌─────────────────────────┐
│ Brystpres   sæt 2 af 3  │
│                         │
│      42,5 kg × 8        │
│                         │
│   [   ✓ FÆRDIG   ]      │
│  for let · for tungt    │
│                         │
│  ⛔ Maskinen er optaget  │
└─────────────────────────┘
```

- Åbner man appen på en træningsdag, er "Start træning" den eneste store knap.
- **✓ Færdig:** registrerer sættet med de viste tal, giver et kort haptisk klik og starter pausetimeren.
  Timeren vises stort med en ring, der tæller ned. Når pausen er slut, kommer en tydelig vibration,
  og næste sæt står klar. Pausen kan springes over med et tryk.
- **For let / for tungt:** registrerer sættet og justerer vægten med ét vægttrin til næste sæt
  og til næste gang.
- **Afvigende antal gentagelser:** man kan holde ✓ nede, eller trykke på tallet, og vælge reps med et
  hurtigt hjul. Det er valgfrit og ikke den normale vej.
- **Maskinen er optaget:** viser 1–3 erstatninger med samme bevægelsesmønster og muskelgruppe,
  blandt tilgængeligt udstyr, med den bedste øverst. Ét tryk vælger den. Vægten omregnes
  via `relativ_faktor` (og brugerens egen historik på øvelsen, hvis den findes), og den rundes til
  øvelsens vægttrin. Hvert forslag har også et lille "har vi ikke". Udskiftningen gælder
  kun i dag, med mindre man vælger "altid".
- Man kan til enhver tid springe en øvelse over eller afslutte træningen.

### 5. Startvægte og automatisk progression

- **Første gang** en øvelse laves, findes der ingen vægt. Appen foreslår en konservativ start
  ud fra erfaring og øvelsestype (en tabel pr. øvelse), og så kalibrerer "for let/for tungt"
  den hurtigt. Første sæt markeres som "find din vægt".
- **Dobbelt progression:** når alle sæt i en øvelse rammer toppen af gentagelsesintervallet,
  stiger vægten med ét vægttrin næste gang. "For tungt" to gange i træk sænker den med ét trin.

### 6. Rekorder og fejring

- **Rekord** = for en given øvelse: højere vægt end nogensinde ved mindst samme antal gentagelser,
  *eller* flere gentagelser end nogensinde ved samme eller højere vægt. Det første sæt nogensinde
  på en øvelse tæller ikke som rekord.
- **Fejring:** konfetti på hele skærmen, en kraftig haptisk sekvens, en lyd (respekterer
  lydløs-knappen og kan slås fra) og teksten "NY REKORD · 45 kg × 8 (+2,5 kg)". Den varer ca. 2 s
  og kan trykkes væk. Pausetimeren kører videre bagved.
- **Opsummering efter træningen:** varighed, antal sæt, samlet løftet vægt og et kort pr. rekord.

### 7. Udseende og fornemmelse

- Mørkt tema, én kraftig accentfarve og meget store tal. Tryk-områderne er mindst 64 pt høje.
- Hurtige, bløde overgange mellem sæt (react-native-reanimated).
- Haptik: let ved tryk, medium når pausen er slut, kraftig sekvens ved rekord.

### 8. Øvrige skærme

- **Hjem:** dagens træning og knappen "Start"; ugens fremdrift som prikker.
- **Program:** se og rediger programmet.
- **Historik:** en liste over tidligere træninger. Hvis man trykker på en øvelse, ser man de seneste sæt og rekorden.
- **Indstillinger:** lyd til/fra, fravalgt udstyr (kan fortrydes), lav onboarding om.

### 9. Data (lokalt)

- `profil`: mål, erfaring, dage, tid, hensyn, indstillinger
- `program`: dage → ordnede øvelser med sæt/reps/pause
- `udstyr_fravalgt`: liste
- `øvelsestilstand`: pr. øvelse: arbejdsvægt og seneste resultat
- `træninger`: dato, øvelser, sæt (vægt, reps, feedback)
- `rekorder`: afledt af træninger, caches pr. øvelse

## Sådan køres appen (v1)

**Besluttet af brugeren:** brugeren henter koden til sin egen computer, kører `npm install`
og `npx expo start` og scanner QR-koden med Expo Go på sin iPhone. README skal forklare det trin for trin.
Projektet skal derfor bruge en Expo SDK-version, som den aktuelle Expo Go i App Store understøtter.

## Overladt til udvikleren

- Det præcise øvelsesbibliotek, startvægttabellen og værdierne for `relativ_faktor`.
- Valget af lagring (AsyncStorage eller SQLite), navigationsbibliotek og konfetti-implementering.
- Accentfarve og typografi inden for rammen "mørk, energisk og store tal".
- Testopsætning: logikken (generering, progression, udskiftning og rekorder) skal skrives som rene
  funktioner med enhedstests.

## Mine valg (kan rettes)

- Simpel historik uden grafer i v1.
- "Har vi ikke" fravælger hele udstyret, ikke kun den ene øvelse.
- Udskiftning gælder kun i dag, med mindre man vælger "altid".
- Lyd ved rekord er slået til som standard og respekterer lydløs-knappen.
- Første sæt nogensinde tæller ikke som rekord.
