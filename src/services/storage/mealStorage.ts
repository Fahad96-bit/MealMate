import AsyncStorage from '@react-native-async-storage/async-storage';
import { Meal, PendingMeal } from '../../types';

const MEALS_KEY = 'meals';
const PENDING_MEALS_KEY = 'pending_meals';
const LAST_SYNCED_KEY = 'last_synced_at';
const WEEKLY_GOAL_KEY = 'weekly_goal';

export class MealStorage {
  async getMeals(): Promise<Meal[]> {
    try {
      const mealsJson = await AsyncStorage.getItem(MEALS_KEY);
      return mealsJson ? JSON.parse(mealsJson) : [];
    } catch (error) {
      return [];
    }
  }

  async saveMeals(meals: Meal[]): Promise<void> {
    try {
      await AsyncStorage.setItem(MEALS_KEY, JSON.stringify(meals));
    } catch (error) {
      throw error;
    }
  }

  async getPendingMeals(): Promise<PendingMeal[]> {
    try {
      const pendingJson = await AsyncStorage.getItem(PENDING_MEALS_KEY);
      return pendingJson ? JSON.parse(pendingJson) : [];
    } catch (error) {
      return [];
    }
  }

  async savePendingMeals(pendingMeals: PendingMeal[]): Promise<void> {
    try {
      await AsyncStorage.setItem(PENDING_MEALS_KEY, JSON.stringify(pendingMeals));
    } catch (error) {
      throw error;
    }
  }

  async getLastSyncedAt(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(LAST_SYNCED_KEY);
    } catch (error) {
      return null;
    }
  }

  async setLastSyncedAt(timestamp: string): Promise<void> {
    try {
      await AsyncStorage.setItem(LAST_SYNCED_KEY, timestamp);
    } catch (error) {
      throw error;
    }
  }

  async getWeeklyGoal(): Promise<number> {
    try {
      const goal = await AsyncStorage.getItem(WEEKLY_GOAL_KEY);
      return goal ? parseInt(goal, 10) : 2000;
    } catch (error) {
      return 2000;
    }
  }

  async setWeeklyGoal(goal: number): Promise<void> {
    try {
      await AsyncStorage.setItem(WEEKLY_GOAL_KEY, goal.toString());
    } catch (error) {
      throw error;
    }
  }

  async clearAll(): Promise<void> {
    try {
      await AsyncStorage.multiRemove([
        MEALS_KEY,
        PENDING_MEALS_KEY,
        LAST_SYNCED_KEY,
        WEEKLY_GOAL_KEY,
      ]);
    } catch (error) {
      throw error;
    }
  }
}

export const mealStorage = new MealStorage();
