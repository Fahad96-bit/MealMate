import { describe, it, expect } from 'vitest';
import { 
  validateMealForm, 
  getFieldError, 
  hasErrors,
  ValidationError
} from '../src/utils/validation';
import { MealFormData } from '../src/types';

const validMealData: MealFormData = {
  title: 'Chicken Salad',
  calories: 500,
  protein: 30,
  carbs: 25,
  fat: 20,
};

describe('validateMealForm', () => {
  it('should pass validation for valid data', () => {
    const errors = validateMealForm(validMealData);
    expect(errors).toHaveLength(0);
  });

  describe('title validation', () => {
    it('should require title', () => {
      const data = { ...validMealData, title: '' };
      const errors = validateMealForm(data);
      expect(errors).toContainEqual({
        field: 'title',
        message: 'Meal title is required'
      });
    });

    it('should require title with only whitespace', () => {
      const data = { ...validMealData, title: '   ' };
      const errors = validateMealForm(data);
      expect(errors).toContainEqual({
        field: 'title',
        message: 'Meal title is required'
      });
    });

    it('should require minimum length', () => {
      const data = { ...validMealData, title: 'A' };
      const errors = validateMealForm(data);
      expect(errors).toContainEqual({
        field: 'title',
        message: 'Meal title must be at least 2 characters'
      });
    });

    it('should enforce maximum length', () => {
      const data = { ...validMealData, title: 'A'.repeat(51) };
      const errors = validateMealForm(data);
      expect(errors).toContainEqual({
        field: 'title',
        message: 'Meal title must be less than 50 characters'
      });
    });

  });

  describe('calories validation', () => {
    it('should require positive calories', () => {
      const data = { ...validMealData, calories: 0 };
      const errors = validateMealForm(data);
      expect(errors).toContainEqual({
        field: 'calories',
        message: 'Calories must be greater than 0'
      });
    });

    it('should reject negative calories', () => {
      const data = { ...validMealData, calories: -100 };
      const errors = validateMealForm(data);
      expect(errors).toContainEqual({
        field: 'calories',
        message: 'Calories must be greater than 0'
      });
    });

    it('should enforce maximum calories', () => {
      const data = { ...validMealData, calories: 10001 };
      const errors = validateMealForm(data);
      expect(errors).toContainEqual({
        field: 'calories',
        message: 'Calories must be less than 10,000'
      });
    });
  });

  describe('macronutrient validation', () => {
    it('should reject negative protein', () => {
      const data = { ...validMealData, protein: -10 };
      const errors = validateMealForm(data);
      expect(errors).toContainEqual({
        field: 'protein',
        message: 'Protein cannot be negative'
      });
    });

    it('should reject negative carbs', () => {
      const data = { ...validMealData, carbs: -5 };
      const errors = validateMealForm(data);
      expect(errors).toContainEqual({
        field: 'carbs',
        message: 'Carbs cannot be negative'
      });
    });

    it('should reject negative fat', () => {
      const data = { ...validMealData, fat: -2 };
      const errors = validateMealForm(data);
      expect(errors).toContainEqual({
        field: 'fat',
        message: 'Fat cannot be negative'
      });
    });

    it('should enforce maximum protein', () => {
      const data = { ...validMealData, protein: 1001 };
      const errors = validateMealForm(data);
      expect(errors).toContainEqual({
        field: 'protein',
        message: 'Protein must be less than 1,000g'
      });
    });

    it('should enforce maximum carbs', () => {
      const data = { ...validMealData, carbs: 1001 };
      const errors = validateMealForm(data);
      expect(errors).toContainEqual({
        field: 'carbs',
        message: 'Carbs must be less than 1,000g'
      });
    });

    it('should enforce maximum fat', () => {
      const data = { ...validMealData, fat: 1001 };
      const errors = validateMealForm(data);
      expect(errors).toContainEqual({
        field: 'fat',
        message: 'Fat must be less than 1,000g'
      });
    });
  });

  it('should return multiple errors for invalid data', () => {
    const data: MealFormData = {
      title: '',
      calories: -100,
      protein: -10,
      carbs: 1001,
      fat: 1001,
    };
    const errors = validateMealForm(data);
    expect(errors).toHaveLength(5);
  });
});

describe('getFieldError', () => {
  const errors: ValidationError[] = [
    { field: 'title', message: 'Title is required' },
    { field: 'calories', message: 'Calories must be positive' },
  ];

  it('should return error message for existing field', () => {
    expect(getFieldError(errors, 'title')).toBe('Title is required');
    expect(getFieldError(errors, 'calories')).toBe('Calories must be positive');
  });

  it('should return undefined for non-existing field', () => {
    expect(getFieldError(errors, 'protein')).toBeUndefined();
    expect(getFieldError(errors, 'carbs')).toBeUndefined();
  });

  it('should return undefined for empty errors array', () => {
    expect(getFieldError([], 'title')).toBeUndefined();
  });
});

describe('hasErrors', () => {
  it('should return true for non-empty errors array', () => {
    const errors: ValidationError[] = [
      { field: 'title', message: 'Title is required' }
    ];
    expect(hasErrors(errors)).toBe(true);
  });

  it('should return false for empty errors array', () => {
    expect(hasErrors([])).toBe(false);
  });
});
