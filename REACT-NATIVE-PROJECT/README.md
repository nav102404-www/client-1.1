# Kinetic Studio — Workout Log (React Native CLI + AsyncStorage)

An original, offline-first **React Native Community CLI** mobile CRUD application written purely in **JavaScript (`.js`) and JSX (`.jsx`)** with a bespoke **Obsidian Carbon & Kinetic Volt** athletic interface, **local Register & Login privacy vaults**, real-time reactive telemetry & analytics, responsive portrait/landscape/tablet layouts, and **100% on-device persistence via `@react-native-async-storage/async-storage`**.

---

## Key Features

### 1. Local Account Register, Login & Privacy Isolation (AsyncStorage Only)
- **Private On-Device Registration & Login:** Create an athlete account (Full Name, Email, Password + Confirm Password with live strength meter, Fitness Goal) or sign back in locally.
- **No Plaintext Passwords:** Passwords are protected in pure JavaScript via per-user random salts and iterated SHA-256 stretching (`src/utils/authCrypto.js`).
- **Strict Per-User Workout Vaults:** Each user's records are stored under an isolated AsyncStorage key (`@workout_log_records_v1_<userId>`). Switching accounts isolates workouts, goals, theme, and analytics completely.
- **Persistent Session & Privacy Shield:** Active sessions persist across closing/reopening the app (`@workout_log_session_v1`). A 1-tap **Privacy Shield** masks email, training goals, and workout notes on screen for gym shoulder-surfing protection.

### 2. Full Real-Time CRUD & Workout Studio
- **Create:** Controlled form (`WorkoutForm.jsx`) with Exercise Name, Sets, Reps / Seconds (`reps` / `sec` toggle), color-coded `Pressable` Difficulty pills (`Easy` | `Moderate` | `Hard`), plus optional collapsible Category (`Strength` | `Cardio` | `Core` | `Mobility`) and Coach Note. Generates unique IDs, prepends immutably, persists via `JSON.stringify()`, auto-clears, and shows `"Workout added!"`.
- **Read & Real-Time Controls:** Auto-loads via `useEffect` + `JSON.parse()` into a responsive `FlatList` (`1` column on phone, `2` columns on landscape/tablet) using `<WorkoutItem />`, live 4-metric Telemetry Deck (Exercises, Total Sets, Total Volume, Session Completion %), live Search bar, Difficulty filter chips, Sort cycling (`Newest`, `Hardest`, `Most Sets`, `A–Z`), and clear Empty State (`"No workouts logged yet. Add your first set above!"`).
- **Update & Quick Live Adjustments:** Tap **Edit** to populate `"Edit Workout"` mode (`"Update Workout"` & `"Cancel"`, preserving original `id` via immutable `.map(...)`), OR use live **1-tap completion checkmarks** and **`− / +` Set steppers** directly on cards with instant AsyncStorage persistence.
- **Delete with Confirmation:** Native `Alert.alert("Delete Workout", ...)` with **Cancel** (no change) and **Delete** (immutable `.filter(...)` + AsyncStorage save).
- **Live Rest Timer:** Cross-tab 1-second countdown timer (`30s` / `60s` / `90s`, Start/Pause/Reset) with animated progress bar.
- **Real-Time Analytics & Profile Center:** Dedicated **Analytics** tab (Weekly Set Target progress, color-coded Difficulty Mix & Category charts, Top Volume highlight, Live Session Activity stream) and **Profile** tab (Edit Profile, Change Password, Dark/Light Studio Theme toggle, Privacy Shield, Local Vault Inspector, Clear Workouts, Sign Out).

### 3. Validation & Storage Error Safety
- Required Exercise Name (`"Exercise name is required."`)
- Positive integer Sets (`"Sets must be greater than 0"`) and Reps / Seconds (`"Reps/Seconds must be greater than 0"`)
- All `AsyncStorage.getItem()` and `AsyncStorage.setItem()` calls wrapped in `try / catch` with `Alert.alert` feedback on errors.

---

## Code Architecture

```text
REACT-NATIVE-PROJECT/
├── App.jsx                              # Studio shell, top bar, telemetry deck, responsive FlatList, bottom dock
├── index.js                             # React Native app entrypoint
├── package.json                         # Dependencies & scripts
├── src/
│   ├── storage/
│   │   ├── workoutStorage.js            # Isolated per-user loadWorkouts() & saveWorkouts() AsyncStorage helpers
│   │   └── authStorage.js               # Local Register, Login, Session, Profile & Password AsyncStorage helpers
│   ├── utils/
│   │   └── authCrypto.js                # Pure-JS salted SHA-256 hashing, password strength & email masking
│   ├── context/
│   │   └── WorkoutStoreContext.jsx      # Real-time reactive store, telemetry, activity stream & rest timer
│   ├── hooks/
│   │   └── useResponsiveLayout.js       # Dynamic portrait / landscape / tablet breakpoint hook
│   ├── theme/
│   │   └── designTokens.js              # Obsidian Dark Studio & Light Editorial design tokens
│   └── components/
│       ├── LandingScreen.jsx            # Welcome landing page with Get Started / Sign In navigation
│       ├── AuthScreen.jsx               # Responsive Sign In & Create Account screen
│       ├── BrandMark.jsx                # Geometric Kinetic Pulse brand emblem
│       ├── RestTimerBar.jsx             # Live countdown rest timer widget
│       ├── WorkoutForm.jsx              # Reusable Add/Edit form with inline validation & optional details
│       ├── WorkoutItem.jsx              # Reusable card with intensity spine, completion check, set stepper, Edit/Delete
│       ├── AnalyticsView.jsx            # Live charts, personal highlights & real-time activity feed
│       └── ProfileView.jsx              # Profile editor, password rotation, Privacy Shield & Vault Inspector
└── __tests__/
    ├── authStorage.test.js              # Auth hashing, login, profile & password unit tests
    ├── workoutStorage.test.js           # Storage JSON, per-user isolation & error unit tests
    └── App.test.jsx                     # End-to-end Auth, CRUD, real-time features, persistence & isolation tests
```

---

## Installation & Run Instructions

1. **Install dependencies:**
   ```bash
   cd REACT-NATIVE-PROJECT
   npm install
   ```
2. **Start Metro bundler (Terminal 1):**
   ```bash
   npm start
   ```
3. **Run on Android emulator or physical device (Terminal 2):**
   ```bash
   npm run android
   ```
4. **Run linter and full automated test suite:**
   ```bash
   npm run lint
   npm test -- --watchAll=false
   ```

---

## Ready-to-Use Fictional Sample Records (For Live Demo)

| # | Exercise Name | Sets | Reps / Seconds | Difficulty |
|---|---|---|---|---|
| 1 | `Push-ups` | `3` | `15` | `Easy` |
| 2 | `Bodyweight Squats` | `4` | `20` | `Moderate` |
| 3 | `Forearm Plank` | `3` | `60` (`sec`) | `Hard` |
| 4 | `Dumbbell Bicep Curls` | `3` | `12` | `Moderate` |
| 5 | `Jumping Jacks` | `2` | `45` (`sec`) | `Easy` |

---

## Packaging for Submission

Exclude generated folders before zipping `REACT-NATIVE-PROJECT`:
- `node_modules/`
- `android/build/`, `android/app/build/`, `android/.gradle/`
- `ios/build/`, `ios/Pods/`
