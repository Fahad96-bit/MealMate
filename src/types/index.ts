export interface Meal {
  id: string;
  title: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  createdAt: string;
  updatedAt: string;
}

export interface MealFormData {
  title: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface WeeklyTotals {
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
  averageCalories: number;
  averageProtein: number;
  averageCarbs: number;
  averageFat: number;
  mealCount: number;
}

export interface SyncResponse {
  applied: string[];
  changes: Meal[];
  serverTime: string;
}

export interface SyncRequest {
  upserts: Meal[];
  since: string | null;
}

export interface PendingMeal extends Meal {
  pending: boolean;
}

export interface AppState {
  meals: Meal[];
  pendingMeals: PendingMeal[];
  lastSyncedAt: string | null;
  isLoading: boolean;
  error: string | null;
  weeklyCalorieGoal: number;
}

export interface WeeklyGoal {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface ValidationError {
  field: keyof MealFormData;
  message: string;
}
