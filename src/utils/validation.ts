import { MealFormData } from '../types';

export interface ValidationError {
  field: keyof MealFormData;
  message: string;
}

export function validateMealForm(data: MealFormData): ValidationError[] {
  const errors: ValidationError[] = [];

  if (!data.title.trim()) {
    errors.push({ field: 'title', message: 'Meal title is required' });
  } else if (data.title.trim().length < 2) {
    errors.push({ field: 'title', message: 'Meal title must be at least 2 characters' });
  } else if (data.title.trim().length > 50) {
    errors.push({ field: 'title', message: 'Meal title must be less than 50 characters' });
  } else if (!/^[a-zA-Z\s]+$/.test(data.title.trim())) {
    errors.push({ field: 'title', message: 'Meal title must contain only letters and spaces' });
  }

  if (data.calories <= 0) {
    errors.push({ field: 'calories', message: 'Calories must be greater than 0' });
  } else if (data.calories > 10000) {
    errors.push({ field: 'calories', message: 'Calories must be less than 10,000' });
  }

  if (data.protein < 0) {
    errors.push({ field: 'protein', message: 'Protein cannot be negative' });
  } else if (data.protein > 1000) {
    errors.push({ field: 'protein', message: 'Protein must be less than 1,000g' });
  }

  if (data.carbs < 0) {
    errors.push({ field: 'carbs', message: 'Carbs cannot be negative' });
  } else if (data.carbs > 1000) {
    errors.push({ field: 'carbs', message: 'Carbs must be less than 1,000g' });
  }

  if (data.fat < 0) {
    errors.push({ field: 'fat', message: 'Fat cannot be negative' });
  } else if (data.fat > 1000) {
    errors.push({ field: 'fat', message: 'Fat must be less than 1,000g' });
  }

  return errors;
}

export function getFieldError(errors: ValidationError[], field: keyof MealFormData): string | undefined {
  return errors.find(error => error.field === field)?.message;
}

export function hasErrors(errors: ValidationError[]): boolean {
  return errors.length > 0;
}
