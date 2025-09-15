# MealMate

A React Native app for tracking meals and weekly nutrition goals, built with Expo.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the app:
   ```bash
   # iOS Simulator
   npm run ios
   
   # Android Emulator  
   npm run android
   ```

**Note**: This app uses Expo, so make sure you have the Expo CLI installed (`npm install -g @expo/cli`) and iOS Simulator or Android Emulator running.

## Running Tests

```bash
npm test
```

## Project Structure

```
src/
├── components/          # UI components
│   ├── MealForm/       # Meal creation form
│   ├── MealListItem/   # Individual meal display
│   └── WeeklySummary/  # Weekly progress chart
├── screens/            # Main app screens
│   ├── MealsScreen/    # Meal list and management
│   └── SummaryScreen/  # Weekly summary view
├── services/           # Business logic
│   ├── api/           # Mock API for sync
│   ├── storage/       # Local storage wrapper
│   └── sync/          # Offline sync logic
├── state/             # Zustand store
├── utils/             # Helper functions
└── types/             # TypeScript definitions

tests/                 # Test files
├── calculations.test.ts
├── validation.test.ts
├── syncService.test.ts
└── useMealStore.test.ts
```

## Architecture Decisions

- **Zustand over Redux**: Simpler state management with better TypeScript support
- **AsyncStorage over SQLite**: Easier setup for MVP, can migrate later
- **Offline-first sync**: Queue changes locally, sync when online
- **Mock API**: Simulates real backend for testing sync logic
- **Vitest over Jest**: Faster test execution and better TypeScript integration
- **Simple conflict resolution**: Newer timestamp wins for sync conflicts
- **Repository pattern**: Abstracts storage layer for easy backend migration
- **TypeScript strict mode**: Full type safety throughout the app

## What's Completed

✅ **Core Features:**
- Add/edit/delete meals with validation
- Weekly nutrition totals and averages
- Calorie goal tracking with progress bars
- Offline-first sync with conflict resolution
- Local storage with AsyncStorage
- Tab navigation between Meals and Summary screens

✅ **Testing:**
- Unit tests for calculations and validation
- Sync service tests for queueing logic
- State management tests
- 48 tests total, all passing

## What's Next (with more time)

- **Real backend integration** with proper authentication
- **Meal photos and barcode scanning** for easier data entry
- **Push notifications** for meal reminders
- **Data export** to CSV/PDF formats
- **Advanced analytics** with charts and trends
- **Social features** for sharing meals with friends

