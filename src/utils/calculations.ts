import { Meal, WeeklyTotals } from '../types';
import { startOfWeek, endOfWeek, isWithinInterval, parseISO } from 'date-fns';

export function calculateWeeklyTotals(meals: Meal[], weekStart?: Date): WeeklyTotals {
  const now = new Date();
  const weekStartDate = weekStart || startOfWeek(now, { weekStartsOn: 1 });
  const weekEndDate = endOfWeek(weekStartDate, { weekStartsOn: 1 });

  const weekMeals = meals.filter(meal => {
    const mealDate = parseISO(meal.createdAt);
    return isWithinInterval(mealDate, { start: weekStartDate, end: weekEndDate });
  });

  const totals = weekMeals.reduce(
    (acc, meal) => ({
      totalCalories: acc.totalCalories + meal.calories,
      totalProtein: acc.totalProtein + meal.protein,
      totalCarbs: acc.totalCarbs + meal.carbs,
      totalFat: acc.totalFat + meal.fat,
    }),
    {
      totalCalories: 0,
      totalProtein: 0,
      totalCarbs: 0,
      totalFat: 0,
    }
  );

  const mealCount = weekMeals.length;
  const daysInWeek = 7;

  return {
    ...totals,
    averageCalories: mealCount > 0 ? Math.round(totals.totalCalories / daysInWeek) : 0,
    averageProtein: mealCount > 0 ? Math.round(totals.totalProtein / daysInWeek) : 0,
    averageCarbs: mealCount > 0 ? Math.round(totals.totalCarbs / daysInWeek) : 0,
    averageFat: mealCount > 0 ? Math.round(totals.totalFat / daysInWeek) : 0,
    mealCount,
  };
}

export function calculateCalorieProgress(currentCalories: number, goalCalories: number): {
  percentage: number;
  remaining: number;
  isOverGoal: boolean;
} {
  const percentage = Math.min((currentCalories / goalCalories) * 100, 100);
  const remaining = Math.max(goalCalories - currentCalories, 0);
  const isOverGoal = currentCalories > goalCalories;

  return {
    percentage: Math.round(percentage),
    remaining,
    isOverGoal,
  };
}

export function formatNutritionValue(value: number, unit: string = 'g'): string {
  return `${Math.round(value)}${unit}`;
}

export function formatCalories(calories: number): string {
  return `${Math.round(calories)} cal`;
}

export function getWeekDateRange(weekStart?: Date): { start: string; end: string } {
  const now = new Date();
  const weekStartDate = weekStart || startOfWeek(now, { weekStartsOn: 1 });
  const weekEndDate = endOfWeek(weekStartDate, { weekStartsOn: 1 });

  return {
    start: weekStartDate.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric' 
    }),
    end: weekEndDate.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric' 
    }),
  };
}
