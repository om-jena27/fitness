# 💪 PeakForm — Fitness, Workout & Nutrition Tracker

A modern, cross-platform fitness tracking web and mobile application (**Android APK included**) built with **React 19**, **TypeScript**, **Tailwind CSS**, **Supabase**, and **Capacitor**.

---

## ✨ Features

- **Today Dashboard (`TodayView`)**: Daily overview of workouts, nutrition targets, and activity progress.
- **Workout Logging (`WorkoutsView`)**: Track exercises, sets, reps, and training sessions.
- **Nutrition Tracking (`NutritionView`)**: Log meals, macros, and daily calorie intake.
- **Progress Analytics (`ProgressView`)**: Visualize fitness milestones and performance trends over time.
- **Built-in Fitness Calculators (`tools/`)**:
  - **1RM Calculator** (`OneRepMaxModal`) — Estimate your one-rep maximum.
  - **Plate Calculator** (`PlateCalculatorModal`) — Calculate barbell plate loading.
  - **Maintenance Calorie Calculator** (`MaintenanceCalorieModal`) — Estimate daily TDEE/maintenance calories.
- **Cross-Platform Mobile Support**: Packaged for Android via **Capacitor** (`android/`, `PeakForm.apk`).
- **Cloud Sync**: Powered by **Supabase** (`@supabase/supabase-js`).

---

## 🛠️ Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS
- **Icons & UI**: Lucide React, Canvas Confetti, `html5-qrcode`
- **Backend / Auth**: Supabase
- **Mobile**: Capacitor (`@capacitor/android`)

---

## 🚀 Getting Started

### 1. Clone the repository
```bash
git clone https://github.com/om-jena27/fitness.git
cd fitness
```

### 2. Install dependencies
```bash
npm install
```

### 3. Run the development server
```bash
npm run dev
```

### 4. Build for production / Android
```bash
npm run build
npx cap sync android
```

---

## 📁 Project Structure

```text
fitness/
├── src/
│   ├── components/
│   │   ├── views/         # Today, Workouts, Nutrition, Progress, Settings
│   │   ├── tools/         # 1RM, Plate, and Maintenance Calorie calculators
│   │   ├── home/          # Home dashboard widgets
│   │   ├── modals/        # Interactive modals
│   │   └── profile/       # User profile components
│   ├── context/           # React context state management
│   ├── services/          # API & Supabase services
│   └── data/              # Exercise & nutrition data
├── android/               # Capacitor Android project
├── supabase/              # Supabase configuration & migrations
├── capacitor.config.ts    # Capacitor config (com.peakform.fitness)
└── PeakForm.apk           # Pre-built Android APK
```
