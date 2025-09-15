import { describe, it, expect } from 'vitest';
import { 
  calculateWeeklyTotals, 
  calculateCalorieProgress,
  formatNutritionValue,
  formatCalories,
  getWeekDateRange
} from '../src/utils/calculations';
import { Meal } from '../src/types';

const now = new Date();
const currentWeekStart = new Date(now);
currentWeekStart.setDate(now.getDate() - now.getDay() + 1);

const mockMeals: Meal[] = [
  {
    id: '1',
    title: 'Breakfast',
    calories: 300,
    protein: 20,
    carbs: 30,
    fat: 10,
    createdAt: new Date(currentWeekStart.getTime() + 2 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(currentWeekStart.getTime() + 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: '2',
    title: 'Lunch',
    calories: 500,
    protein: 25,
    carbs: 45,
    fat: 20,
    createdAt: new Date(currentWeekStart.getTime() + 3 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(currentWeekStart.getTime() + 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: '3',
    title: 'Dinner',
    calories: 600,
    protein: 30,
    carbs: 50,
    fat: 25,
    createdAt: new Date(currentWeekStart.getTime() + 4 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(currentWeekStart.getTime() + 4 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

describe('calculateWeeklyTotals', () => {
  it('should calculate correct totals for meals in current week', () => {
    const totals = calculateWeeklyTotals(mockMeals);
    
    expect(totals.totalCalories).toBe(1400);
    expect(totals.totalProtein).toBe(75);
    expect(totals.totalCarbs).toBe(125);
    expect(totals.totalFat).toBe(55);
    expect(totals.mealCount).toBe(3);
  });

  it('should calculate correct averages', () => {
    const totals = calculateWeeklyTotals(mockMeals);
    
    expect(totals.averageCalories).toBe(200);
    expect(totals.averageProtein).toBe(11);
    expect(totals.averageCarbs).toBe(18);
    expect(totals.averageFat).toBe(8);
  });

  it('should return zeros for empty meal list', () => {
    const totals = calculateWeeklyTotals([]);
    
    expect(totals.totalCalories).toBe(0);
    expect(totals.totalProtein).toBe(0);
    expect(totals.totalCarbs).toBe(0);
    expect(totals.totalFat).toBe(0);
    expect(totals.mealCount).toBe(0);
    expect(totals.averageCalories).toBe(0);
  });

  it('should filter meals outside current week', () => {
    const oldMeal: Meal = {
      id: '4',
      title: 'Old Meal',
      calories: 1000,
      protein: 50,
      carbs: 100,
      fat: 40,
      createdAt: '2025-01-01T12:00:00Z',
      updatedAt: '2025-01-01T12:00:00Z',
    };
    
    const totals = calculateWeeklyTotals([...mockMeals, oldMeal]);
    
    expect(totals.totalCalories).toBe(1400);
    expect(totals.mealCount).toBe(3);
  });

});

describe('calculateCalorieProgress', () => {
  it('should calculate correct progress when under goal', () => {
    const progress = calculateCalorieProgress(1000, 2000);
    
    expect(progress.percentage).toBe(50);
    expect(progress.remaining).toBe(1000);
    expect(progress.isOverGoal).toBe(false);
  });

  it('should calculate correct progress when over goal', () => {
    const progress = calculateCalorieProgress(2500, 2000);
    
    expect(progress.percentage).toBe(100);
    expect(progress.remaining).toBe(0);
    expect(progress.isOverGoal).toBe(true);
  });

  it('should handle zero calories', () => {
    const progress = calculateCalorieProgress(0, 2000);
    
    expect(progress.percentage).toBe(0);
    expect(progress.remaining).toBe(2000);
    expect(progress.isOverGoal).toBe(false);
  });

  it('should handle zero goal', () => {
    const progress = calculateCalorieProgress(100, 0);
    
    expect(progress.percentage).toBe(100);
    expect(progress.remaining).toBe(0);
    expect(progress.isOverGoal).toBe(true);
  });
});

describe('formatNutritionValue', () => {
  it('should format values with default unit', () => {
    expect(formatNutritionValue(25.7)).toBe('26g');
    expect(formatNutritionValue(0)).toBe('0g');
    expect(formatNutritionValue(100.9)).toBe('101g');
  });

  it('should format values with custom unit', () => {
    expect(formatNutritionValue(25.7, 'cal')).toBe('26cal');
    expect(formatNutritionValue(0, 'mg')).toBe('0mg');
  });
});

describe('formatCalories', () => {
  it('should format calories correctly', () => {
    expect(formatCalories(250.7)).toBe('251 cal');
    expect(formatCalories(0)).toBe('0 cal');
    expect(formatCalories(1000.9)).toBe('1001 cal');
  });
});

