# Kinetic Studio — Workout Log (`React Native CLI + AsyncStorage`)

An original, offline-first **React Native Community CLI (`0.89.0`)** mobile CRUD application written purely in **JavaScript (`.js`) and JSX (`.jsx`)**, featuring a bespoke **Obsidian Carbon & Kinetic Volt** athletic interface (with 1-tap Light Studio mode), **local Register & Login privacy vaults**, real-time reactive telemetry & analytics, responsive portrait/landscape/tablet layouts, custom **Kinetic Pulse** Android launcher icon, and **100% on-device persistence via `@react-native-async-storage/async-storage`**.

---

## Table of Contents

1. [Part 1: Setup, Run & LMS Submission Guide](#part-1-setup-run--lms-submission-guide)
2. [Part 2: Architecture, Data Schemas, CRUD & Privacy Security](#part-2-architecture-data-schemas-crud--privacy-security)
3. [Part 3: Face-to-Face Presentation Script, Live Demo & Instructor Q&A](#part-3-face-to-face-presentation-script-live-demo--instructor-qa)

---

# Part 1: Setup, Run & LMS Submission Guide

## Prerequisites
- **Node.js** `>= 22.11.0` and **npm**
- **JDK 17** (`JAVA_HOME` configured)
- **Android Studio / Android SDK** (`ANDROID_HOME` configured) with an Android emulator running or a physical Android device connected via USB debugging (`adb devices`)

---

## Step-by-Step Installation & Run Commands

### Step 1: Install Dependencies
```powershell
cd C:\Users\VanKelly\CLIENT-1\REACT-NATIVE-PROJECT
npm install
```

### Step 2: Start Metro Bundler (Terminal 1)
```powershell
npm start
```

### Step 3: Build & Launch on Android Emulator or Physical Device (Terminal 2)
```powershell
npm run android
```

### Step 4: Run Automated Quality Checks (Optional During Defense)
```powershell
npx tsc --noEmit
npm run lint
npm test -- --watchAll=false
```
- **Observed Results:** `tsc` (`0` errors), ESLint (`0` errors, `0` warnings), Jest (`3/3` test suites, `17/17` tests passing).

---

## Resetting Local Storage Before a Fresh Live Demo
Kung gusto mong magsimula ulit sa **fresh install state** (Landing Page → Register → Empty Workout List `[]`) sa Android emulator:
```powershell
adb shell pm clear com.workoutlog
```

---

## LMS ZIP Submission Checklist (Excluding Generated Build Folders)
Bago i-zip ang `REACT-NATIVE-PROJECT` para ipasa sa LMS, siguraduhing **hindi kasama** ang mga generated/heavy folders na ito:
- `node_modules/`
- `android/build/`
- `android/app/build/`
- `android/.gradle/`
- `ios/build/` at `ios/Pods/` (kung meron)

Kasama dapat ang buong `src/`, `__tests__/`, `android/app/src/` (kasama ang custom `ic_launcher` icons), `App.jsx`, `index.js`, `package.json`, at `README.md`.

---

## Quick Troubleshooting

| Problema | Dahilan & Solusyon |
|---|---|
| `Unable to load script` / Metro not connected | Hindi tumatakbo ang Metro sa port `8081`. I-run ang `npm start` sa Terminal 1 at `adb reverse tcp:8081 tcp:8081`. |
| Lumang green Android icon ang lumalabas | I-rebuild ang APK via `npm run android` (o i-uninstall muna ang lumang app sa emulator: `adb uninstall com.workoutlog`). |
| Walang laman pagkabukas ng app | Normal ito sa fresh install! Walang hardcoded sample workouts—mag-Register muna sa Landing Page, tapos mag-Add ng workouts. |

---
---

# Part 2: Architecture, Data Schemas, CRUD & Privacy Security

## 1. End-to-End Application Flow

```text
Android Launcher (Custom Kinetic Pulse Icon — Workout Log)
   │
   ▼
App.jsx (SafeAreaProvider → WorkoutStoreProvider → KineticStudioShell)
   ├── Unauthenticated Gate:
   │     ├── LandingScreen.jsx ("Get Started" / "Sign In")
   │     └── AuthScreen.jsx (Register / Sign In + Salted SHA-256 + Password Strength Meter)
   │
   └── Authenticated Studio (3-Tab Bottom Dock):
         ├── Workouts Tab (Primary CRUD Screen)
         │     ├── Top Studio Bar (BrandMark, Greeting, LIVE Status, PRIVACY Shield, DARK/LIGHT Toggle)
         │     ├── 4-Tile Telemetry Deck (Exercises, Total Sets, Total Volume, Session Completed %)
         │     ├── RestTimerBar.jsx (Live 30s / 60s / 90s Countdown Timer)
         │     ├── WorkoutForm.jsx (Add / Edit Mode + Inline Validation + Optional Category & Notes)
         │     ├── Real-Time Search, Difficulty Filter Chips & Sort Control
         │     └── Responsive FlatList (1 col Phone / 2 cols Landscape-Tablet) → WorkoutItem.jsx
         │
         ├── Analytics Tab (AnalyticsView.jsx)
         │     └── Weekly Set Target, Difficulty Mix Chart, Category Breakdown, Top Volume, Live Activity Feed
         │
         └── Profile & Privacy Tab (ProfileView.jsx)
               └── Edit Profile, Change Password, Privacy Shield, Theme Toggle, Vault Inspector, Clear/Sign Out
   │
   ▼
Isolated On-Device Persistence (@react-native-async-storage/async-storage ONLY)
   ├── @workout_log_users_v1              (Registered accounts with salted SHA-256 hashes)
   ├── @workout_log_session_v1            (Active logged-in userId)
   └── @workout_log_records_v1_<userId>   (Private per-user workout JSON array)
```

---

## 2. AsyncStorage JSON Data Schemas

Lahat ng data ay naka-store locally sa device gamit ang `@react-native-async-storage/async-storage` (`JSON.stringify()` at `JSON.parse()`), at **walang backend server o hardcoded workout array**.

### A. Workout Record Schema (`@workout_log_records_v1_<userId>`)
Bawat record ay may unique `id` at meaningful attributes:

| Field | Type | Validation / Default | Purpose |
|---|---|---|---|
| `id` | `string` | Auto-generated (`Date.now().toString()` + collision check) | Stable `FlatList` `keyExtractor`; preserved kapag nag-Edit |
| `exerciseName` | `string` | Required, non-empty trimmed string | Pangalan ng exercise (e.g., `"Push-ups"`) |
| `sets` | `number` | Required positive integer (`> 0`) | Bilang ng sets (e.g., `3`) |
| `repsOrSeconds` | `number` | Required positive integer (`> 0`) | Repetitions o hold duration in seconds (e.g., `15` o `60`) |
| `difficulty` | `string` | `"Easy"` \| `"Moderate"` \| `"Hard"` | Intensity level (Green / Orange / Red badge & 5px accent spine) |
| `unit` | `string` | Default `"reps"` (`"reps"` \| `"sec"`) | Nililinaw kung reps o seconds |
| `category` | `string` | Default `"Strength"` (`"Strength"` \| `"Cardio"` \| `"Core"` \| `"Mobility"`) | Ginagamit sa real-time Analytics breakdown |
| `notes` | `string` | Default `""` | Optional coach note (masked kapag naka-ON ang Privacy Shield) |
| `completed` | `boolean` | Default `false` | 1-tap session completion toggle |
| `updatedAt` | `string` | ISO timestamp | Real-time audit & sync timestamp |

### B. User Account & Session Schemas (`@workout_log_users_v1` & `@workout_log_session_v1`)
- **User Account:** `id`, `fullName`, `email` (lowercase unique), `passwordSalt` (32-char hex), `passwordHash` (256-round salted SHA-256 digest — **walang plaintext password**), `fitnessGoal`, `weeklySetTarget`, `privacyMode`, `themeMode`, `createdAt`.
- **Active Session:** `userId`, `signedInAt` — awtomatikong nire-restore ng `restoreSessionUser()` pagbukas ng app.

---

## 3. Core CRUD, Real-Time & Privacy Features

### A. CREATE (`WorkoutForm.jsx` + `addWorkout`)
- Controlled form gamit ang `TextInput` (Exercise Name, Sets, Reps / Seconds), `reps`/`sec` toggle, `Pressable` Difficulty pills (`Easy` | `Moderate` | `Hard`), at collapsible optional Category & Coach Note.
- Validation rules:
  - Blangko o puro spaces sa Exercise Name → `"Exercise name is required."`
  - Sets `<= 0` o hindi valid whole number → `"Sets must be greater than 0"`
  - Reps/Seconds `<= 0` o hindi valid whole number → `"Reps/Seconds must be greater than 0"`
- Nagge-generate ng unique `id`, nag-a-add immutably (`[newRecord, ...workouts]`), nagse-save agad sa AsyncStorage via `JSON.stringify()`, nagki-clear ng form, at nagpapakita ng `"Workout added!"` floating toast (zero layout jump).

### B. READ (`useEffect` + `FlatList` + Live Search/Filter/Analytics)
- Sa mount / login, binabasa ng `useEffect` ang isolated user vault via `loadWorkouts(userId)` (`JSON.parse()`) at nire-render sa `FlatList` gamit ang reusable `<WorkoutItem />` at stable `keyExtractor={item => item.id}`.
- Kapag wala pang record, malinaw ang **Empty State**: `"No workouts logged yet. Add your first set above!"`.
- May **4-Tile Live Telemetry Deck** (Logged Exercises, Total Sets, Total Volume, Session Completed %), **Live Search**, **Difficulty Filter Chips** (`All | Easy | Moderate | Hard`), **Sort Toggle** (`Newest | Hardest | Most Sets | A–Z`), at **Analytics Tab**.

### C. UPDATE (`Edit Workout` Mode + Quick Live Steppers)
- Kapag tinap ang **Edit** sa card: awtomatikong nag-scroll pataas, pinupuno ang form ng current values, nagiging `"Edit Workout"` ang header, at lumalabas ang `"Update Workout"` at `"Cancel"` buttons.
- Pinapanatili ang original `id` at ina-update lang ang napiling record gamit ang immutable `workouts.map(...)`, sabay save sa AsyncStorage at `"Workout updated!"` feedback.
- Bonus real-time updates sa card mismo: **1-tap Completion Checkmark** (`✓`) at **`− / +` Set Stepper** na agad nag-u-update ng totals, analytics, at AsyncStorage.

### D. DELETE (With Native Confirmation Dialog)
- Kapag tinap ang **Delete** sa card, nagti-trigger ng native `Alert.alert("Delete Workout", 'Are you sure you want to remove "<exerciseName>"?', ...)` na may **Cancel** at **Delete**.
- Kapag **Cancel** → walang mababago sa listahan o AsyncStorage.
- Kapag **Delete** → tinatanggal immutably gamit ang `workouts.filter(item => item.id !== workoutId)` at agad sini-save sa AsyncStorage.

### E. Storage Error Safety & Privacy Protection
- Lahat ng `AsyncStorage.getItem()` at `AsyncStorage.setItem()` calls ay nakabalot sa `try / catch` blocks at nagpapakita ng `Alert.alert('Storage Error', ...)` kung magkaroon ng read/write error.
- **Per-User Vault Isolation:** Ang workouts ni User A (`@workout_log_records_v1_usr_...`) ay hindi nakikita ni User B.
- **Privacy Shield (`PRIVACY` / `SHIELD`):** 1-tap shoulder-surfing protection na nag-ma-mask ng pangalan/email (`al•••@example.com`), fitness goal (`Goal Masked`), at workout notes sa screen.

---

## 4. Exact Source Code File Map (`REACT-NATIVE-PROJECT/`)

- **Entry & Main Shell:** `index.js`, `App.jsx`
- **Local Storage & Crypto:** `src/storage/workoutStorage.js`, `src/storage/authStorage.js`, `src/utils/authCrypto.js`
- **Real-Time Store & Responsive Hooks:** `src/context/WorkoutStoreContext.jsx`, `src/hooks/useResponsiveLayout.js`, `src/theme/designTokens.js`
- **Reusable UI Components:**
  - `src/components/LandingScreen.jsx` (Welcome Landing Page)
  - `src/components/AuthScreen.jsx` (Register & Sign In)
  - `src/components/BrandMark.jsx` (Kinetic Pulse Emblem)
  - `src/components/RestTimerBar.jsx` (Live Rest Countdown Timer)
  - `src/components/WorkoutForm.jsx` (Add / Edit Form + Inline Validation)
  - `src/components/WorkoutItem.jsx` (Workout Card + Intensity Spine + Edit/Delete/Steppers)
  - `src/components/AnalyticsView.jsx` (Live Charts & Activity Feed)
  - `src/components/ProfileView.jsx` (Profile Editor, Password Rotation, Privacy Shield & Vault Inspector)
- **Android Native Launcher Icon & Privacy Guard:** `android/app/src/main/java/com/com.workoutlog/MainActivity.kt`, `android/app/src/main/res/drawable/ic_launcher_*.xml`, `android/app/src/main/res/mipmap-*/ic_launcher*.png`, `android/app/src/main/res/mipmap-anydpi-v26/*.xml`
- **Automated Tests:** `__tests__/workoutStorage.test.js`, `__tests__/authStorage.test.js`, `__tests__/App.test.jsx` (**3 suites, 17 passed**)

---
---

# Part 3: Face-to-Face Presentation Script, Live Demo & Instructor Q&A

## 1. Opening Introduction (Pwede Mong Sabihin sa Simula — ~1 Minuto)

> *"Good morning/afternoon po, Sir/Ma'am. Ang ginawa ko pong original React Native mobile CRUD application ay ang **Workout Log (Kinetic Studio)**—isang offline-first workout set tracker na ginawa gamit ang **React Native Community CLI**, pure **JavaScript/JSX**, at **AsyncStorage** para sa local data persistence.*
>
> *Bukod sa kumpletong **Create, Read, Update, at Delete** ng workout sets, dinagdagan ko rin po ito ng **Welcome Landing Page**, **Local Register & Login** gamit ang per-user **salted SHA-256** password hashing para sa privacy ng bawat user, **real-time telemetry at Analytics**, **live Rest Timer**, **Dark/Light Studio theme**, **Privacy Shield**, at **responsive layout** para sa portrait at landscape views—lahat ay tumatakbo 100% offline sa device gamit ang `@react-native-async-storage/async-storage`."*

---

## 2. Ready-to-Use 5 Fictional Sample Records (Para sa Live Demo)

I-type ang 5 sample records na ito sa mismong live presentation:

| # | Exercise Name | Sets | Reps / Seconds | Unit | Difficulty |
|---|---|---|---|---|---|
| 1 | `Push-ups` | `3` | `15` | `reps` | `Easy` |
| 2 | `Bodyweight Squats` | `4` | `20` | `reps` | `Moderate` |
| 3 | `Forearm Plank` | `3` | `60` | `sec` | `Hard` |
| 4 | `Dumbbell Bicep Curls` | `3` | `12` | `reps` | `Moderate` |
| 5 | `Jumping Jacks` | `2` | `45` | `sec` | `Easy` |

---

## 3. Step-by-Step Live Demonstration Flow (5–7 Minutes)

*(Tip: Kung gusto mong magsimula sa malinis na state, i-run muna sa terminal ang `adb shell pm clear com.workoutlog` bago mag-present.)*

### Step 1: Custom App Icon & Welcome Landing Page (30 seconds)
1. Sa Android App Drawer, ituro ang custom **Workout Log** icon (Obsidian + Kinetic Volt bars) at i-tap ito para buksan.
2. Ipakita ang **Welcome Landing Page** (`LandingScreen.jsx`) na may `"Get Started"` at `"I Already Have an Account — Sign In"`.

### Step 2: Local Register & Empty State (45 seconds)
1. I-tap ang **Get Started** → ipakita ang **Create Athlete Account** form, password strength bar (`Weak` → `Fair` → `Strong`), at primary goal pills.
2. Mag-register (hal., `Alex Rivera` / `alex@example.com` / `Kinetic2026`).
3. Pagpasok sa **Workouts** screen, ituro ang **Empty State**: `"No workouts logged yet. Add your first set above!"` at ang `0` counters sa Telemetry Deck.

### Step 3: Validation Test (Invalid Submission — 30 seconds)
1. Iwang blangko (o puro spaces) ang **Exercise Name**, at lagyan ng `0` ang **Sets** at **Reps / Seconds**.
2. I-tap ang **Add Workout** → ipakita ang pulang inline validation errors (`"Exercise name is required."`, `"Sets must be greater than 0"`, `"Reps/Seconds must be greater than 0"`) at patunayang walang na-save.

### Step 4: CREATE & READ (5 Sample Records + Real-Time UI — 1.5 minutes)
1. I-input isa-isa ang **5 sample records** (`Push-ups`, `Bodyweight Squats`, `Forearm Plank`, `Dumbbell Bicep Curls`, `Jumping Jacks`).
2. Sa bawat save, ituro:
   - Nag-clear ang form at lumabas ang `"Workout added!"` floating toast.
   - Real-time tumaas ang Telemetry Deck (`5` exercises, `15` total sets, `431` total volume).
   - Color-coded ang difficulty badges & left spine (**Easy** = green, **Moderate** = orange, **Hard** = red).
3. I-demo nang mabilis ang **Live Search** / **Difficulty Filter**, **1-tap Checkmark**, **`+1` Set Stepper**, at **Rest Timer (`60s`)**.
4. I-tap ang **Analytics** tab sa bottom dock para ipakita ang live recalculation ng Weekly Target, Difficulty Mix bars, at Activity Stream.

### Step 5: UPDATE (Edit Mode — 45 seconds)
1. Bumalik sa **Workouts** tab at i-tap ang **Edit** sa isang card (hal. `Jumping Jacks`).
2. Ituro na napuno ang form ng current values, naging **"Edit Workout"** ang header, at may **"Cancel"** at **"Update Workout"** buttons.
3. Baguhin halimbawa ang Sets sa `5` at Difficulty sa `Hard`, tapos i-tap ang **Update Workout** → updated in place nang hindi nadodoble ang record (preserved ang original `id`).

### Step 6: DELETE (Canceled Deletion + Confirmed Deletion — 45 seconds)
1. I-tap ang **Delete** sa isang card → lalabas ang native `Alert.alert("Delete Workout", "Are you sure you want to remove ...")`.
2. **Test Canceled Deletion:** I-tap muna ang **Cancel** → ipakita na walang nabura (`5` pa rin ang exercises).
3. **Test Confirmed Deletion:** I-tap ulit ang **Delete** → piliin ang **Delete** → nabura ang card (`4` exercises na lang) at nag-update ang summary totals.

### Step 7: Persistence & Privacy Isolation Proof (1 minute)
1. **Close & Reopen Test:** I-close nang tuluyan ang app sa Android Recents (o `adb shell am force-stop com.workoutlog`), tapos buksan ulit ang **Workout Log** → awtomatikong naka-restore ang session at ang exact latest `4` workouts mula sa AsyncStorage!
2. *(Optional Bonus)* Buksan ang **Profile** tab → i-demo ang **Privacy Shield** (`al•••@example.com`, `Goal Masked`) at **Light/Dark Theme** toggle. Kung may oras pa, mag-**Sign Out** at mag-register ng pangalawang user para patunayang isolated ang AsyncStorage vault ng bawat account.

---

## 4. Source Code Explanation Cheat Sheet (Kapag Pinabuksan ng Instructor ang Code)

| Kapag Tinanong ng Instructor... | File na Bubuksan Mo | Ano ang Ipapaliwanag Mo |
|---|---|---|
| **"Nasaan ang AsyncStorage (`JSON.stringify` / `JSON.parse`)?"** | `src/storage/workoutStorage.js` & `src/storage/authStorage.js` | Hiwalay ang storage helpers sa UI. Gumagamit ng `AsyncStorage.getItem()` + `JSON.parse()` sa `loadWorkouts()` at `JSON.stringify()` + `AsyncStorage.setItem()` sa `saveWorkouts()`, lahat ay nakabalot sa `try / catch`. |
| **"Paano mo ginawang immutable ang state updates?"** | `src/context/WorkoutStoreContext.jsx` | Sa Create: `[newRecord, ...workouts]`. Sa Update: `workouts.map(item => item.id === workoutId ? {...} : item)` (pinapanatili ang original `id`). Sa Delete: `workouts.filter(item => item.id !== workoutId)`. |
| **"Nasaan ang `useState`, `useEffect`, at reusable components?"** | `App.jsx`, `src/components/WorkoutForm.jsx`, `src/components/WorkoutItem.jsx` | Functional components lahat. May `useEffect` sa startup session/workout loading at Edit Mode pre-fill. Reusable ang `<WorkoutForm />` (Add/Edit) at `<WorkoutItem />` (FlatList card with `keyExtractor={item => item.id}`). |
| **"Paano gumagana ang validation at error handling?"** | `src/components/WorkoutForm.jsx` & `src/context/WorkoutStoreContext.jsx` | Chini-check ng `validateForm()` ang blank/whitespace name (`"Exercise name is required."`) at positive integers (`> 0`) para sa Sets at Reps/Seconds. Lahat ng storage failures ay nagti-trigger ng `Alert.alert('Storage Error', ...)`. |
| **"Paano naka-secure ang Register/Login offline?"** | `src/utils/authCrypto.js` & `src/storage/authStorage.js` | Walang plaintext password—gumagamit ng pure-JS SHA-256 + random per-user salt (`passwordSalt` + `passwordHash`). Naka-isolate din ang workouts per user key (`@workout_log_records_v1_<userId>`). |

---

## 5. Possible Instructor Defense Questions & Ready Answers (Q&A)

**Q1: Bakit AsyncStorage lang at walang backend API o MySQL/Firebase?**
> *"Base po sa project specification, required na pure local persistence gamit ang `@react-native-async-storage/async-storage` at JSON serialization (`JSON.stringify` / `JSON.parse`). Kaya pati ang Register/Login accounts, session, at per-user workout vaults ay ginawa kong 100% offline-first sa AsyncStorage."*

**Q2: Paano mo sinisigurong hindi nasisira o nagdu-duplicate ang record kapag nag-e-edit?**
> *"Kapag pinindot ang Edit, ipinapasa ang buong workout object sa `WorkoutForm` at sini-save ang target `id`. Pag-submit ng `Update Workout`, ginagamit ng `updateWorkout()` ang `workouts.map(...)` para i-update lang ang record na may kaparehong `id`—kaya preserved ang original `id` at hindi nagdu-duplicate sa `FlatList`."*

**Q3: Bakit `keyExtractor={item => item.id}` ang gamit mo sa `FlatList` imbes na array index?**
> *"Para maging stable ang React list rendering kapag nag-a-add sa unahan, nagfi-filter, o nagde-delete ng items. Auto-generated unique string ID (`Date.now().toString()`) ang `id` ng bawat workout."*

**Q4: Paano mo pinapatunayang hindi hardcoded ang sample records?**
> *"Sa fresh install (`adb shell pm clear com.workoutlog`), walang laman ang AsyncStorage (`[]`), kaya ang Empty State (`'No workouts logged yet. Add your first set above!'`) ang unang lalabas. Ang 5 sample records ay mano-manong ini-input, ine-edit, dine-delete, at nire-reload mula sa AsyncStorage kahit i-force-close at buksan ulit ang app."*
