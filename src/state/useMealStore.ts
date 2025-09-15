import { create } from 'zustand';
import { Meal, MealFormData, AppState } from '../types';
import { mealStorage } from '../services/storage/mealStorage';
import { syncService } from '../services/sync/syncService';
import { generateUUID } from '../utils/uuid';

interface MealStore extends AppState {
  loadMeals: () => Promise<void>;
  addMeal: (mealData: MealFormData) => Promise<void>;
  updateMeal: (id: string, mealData: MealFormData) => Promise<void>;
  deleteMeal: (id: string) => Promise<void>;
  syncMeals: () => Promise<{ success: boolean; error?: string; changes?: Meal[] }>;
  setWeeklyGoal: (goal: number) => Promise<void>;
  loadWeeklyGoal: () => Promise<void>;
  setError: (error: string | null) => void;
  clearError: () => void;
  setLoading: (loading: boolean) => void;
}

export const useMealStore = create<MealStore>((set, get) => ({
  meals: [],
  pendingMeals: [],
  lastSyncedAt: null,
  isLoading: false,
  error: null,
  weeklyCalorieGoal: 2000,
  loadMeals: async () => {
    set({ isLoading: true, error: null });
    try {
      const [meals, pendingMeals, lastSyncedAt] = await Promise.all([
        mealStorage.getMeals(),
        mealStorage.getPendingMeals(),
        mealStorage.getLastSyncedAt(),
      ]);
      
      set({ 
        meals, 
        pendingMeals, 
        lastSyncedAt,
        isLoading: false 
      });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to load meals',
        isLoading: false 
      });
    }
  },

  addMeal: async (mealData: MealFormData) => {
    set({ isLoading: true, error: null });
    try {
      const now = new Date().toISOString();
      const newMeal: Meal = {
        id: generateUUID(),
        ...mealData,
        createdAt: now,
        updatedAt: now,
      };

      await syncService.addMeal(newMeal);

      set(state => ({
        pendingMeals: [...state.pendingMeals, { ...newMeal, pending: true }],
        isLoading: false,
      }));
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to add meal',
        isLoading: false 
      });
    }
  },

  updateMeal: async (id: string, mealData: MealFormData) => {
    set({ isLoading: true, error: null });
    try {
      const now = new Date().toISOString();
      const updatedMeal: Meal = {
        id,
        ...mealData,
        createdAt: get().meals.find(m => m.id === id)?.createdAt || now,
        updatedAt: now,
      };

      await syncService.updateMeal(updatedMeal);

      set(state => {
        const updatedMeals = state.meals.filter(m => m.id !== id);
        
        const existingPendingIndex = state.pendingMeals.findIndex(m => m.id === id);
        let updatedPendingMeals;
        
        if (existingPendingIndex >= 0) {
          updatedPendingMeals = [...state.pendingMeals];
          updatedPendingMeals[existingPendingIndex] = { ...updatedMeal, pending: true };
        } else {
          updatedPendingMeals = [...state.pendingMeals, { ...updatedMeal, pending: true }];
        }

        return {
          meals: updatedMeals,
          pendingMeals: updatedPendingMeals,
          isLoading: false,
        };
      });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to update meal',
        isLoading: false 
      });
    }
  },

  deleteMeal: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      await syncService.deleteMeal(id);

      set(state => ({
        meals: state.meals.filter(m => m.id !== id),
        pendingMeals: state.pendingMeals.filter(m => m.id !== id),
        isLoading: false,
      }));
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to delete meal',
        isLoading: false 
      });
    }
  },

  syncMeals: async () => {
    set({ isLoading: true, error: null });
    try {
      const result = await syncService.syncMeals();
      
      if (result.success) {
        await get().loadMeals();
        set({ isLoading: false });
      } else {
        set({ 
          error: result.error || 'Sync failed',
          isLoading: false 
        });
      }
      
      return result;
    } catch (error) {
      const errorResult = { 
        success: false, 
        error: error instanceof Error ? error.message : 'Sync failed' 
      };
      set({ 
        error: errorResult.error,
        isLoading: false 
      });
      return errorResult;
    }
  },

  setWeeklyGoal: async (goal: number) => {
    try {
      await mealStorage.setWeeklyGoal(goal);
      set({ weeklyCalorieGoal: goal });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to set weekly goal'
      });
    }
  },

  loadWeeklyGoal: async () => {
    try {
      const goal = await mealStorage.getWeeklyGoal();
      set({ weeklyCalorieGoal: goal });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to load weekly goal'
      });
    }
  },

  setError: (error: string | null) => {
    set({ error });
  },

  clearError: () => {
    set({ error: null });
  },

  setLoading: (loading: boolean) => {
    set({ isLoading: loading });
  },
}));
