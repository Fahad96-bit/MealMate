import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useMealStore } from '../src/state/useMealStore';
import { MealFormData } from '../src/types';

vi.mock('../src/services/storage/mealStorage', () => ({
  mealStorage: {
    getMeals: vi.fn(),
    getPendingMeals: vi.fn(),
    getLastSyncedAt: vi.fn(),
    setWeeklyGoal: vi.fn(),
    getWeeklyGoal: vi.fn(),
  },
}));

vi.mock('../src/services/sync/syncService', () => ({
  syncService: {
    addMeal: vi.fn(),
    updateMeal: vi.fn(),
    deleteMeal: vi.fn(),
    syncMeals: vi.fn(),
  },
}));

vi.mock('../src/utils/uuid', () => ({
  generateUUID: vi.fn(() => 'test-uuid'),
}));

describe('useMealStore - Core Logic', () => {
  const mockMeal = {
    id: '1',
    title: 'Test Meal',
    calories: 500,
    protein: 25,
    carbs: 30,
    fat: 20,
    createdAt: '2025-01-15T08:00:00Z',
    updatedAt: '2025-01-15T08:00:00Z',
  };

  const validMealData: MealFormData = {
    title: 'Test Meal',
    calories: 500,
    protein: 25,
    carbs: 30,
    fat: 20,
  };

  beforeEach(() => {
    useMealStore.setState({
      meals: [],
      pendingMeals: [],
      lastSyncedAt: null,
      isLoading: false,
      error: null,
      weeklyCalorieGoal: 2000,
    });
    vi.clearAllMocks();
  });

  describe('Meal Management', () => {
    it('should add meal to pending queue', async () => {
      const { syncService } = await import('../src/services/sync/syncService');
      vi.mocked(syncService.addMeal).mockResolvedValue();

      await useMealStore.getState().addMeal(validMealData);

      const state = useMealStore.getState();
      expect(state.pendingMeals).toHaveLength(1);
      expect(state.pendingMeals[0]).toMatchObject({
        ...validMealData,
        id: 'test-uuid',
        pending: true,
      });
      expect(syncService.addMeal).toHaveBeenCalled();
    });

    it('should update existing meal', async () => {
      const { syncService } = await import('../src/services/sync/syncService');
      vi.mocked(syncService.updateMeal).mockResolvedValue();

      useMealStore.setState({
        meals: [mockMeal],
        pendingMeals: [],
      });

      const updatedData: MealFormData = {
        ...validMealData,
        calories: 600,
      };

      await useMealStore.getState().updateMeal(mockMeal.id, updatedData);

      const state = useMealStore.getState();
      expect(state.meals).toHaveLength(0);
      expect(state.pendingMeals).toHaveLength(1);
      expect(syncService.updateMeal).toHaveBeenCalled();
    });

    it('should delete meal from both lists', async () => {
      const { syncService } = await import('../src/services/sync/syncService');
      vi.mocked(syncService.deleteMeal).mockResolvedValue();

      useMealStore.setState({
        meals: [mockMeal],
        pendingMeals: [{ ...mockMeal, pending: true }],
      });

      await useMealStore.getState().deleteMeal(mockMeal.id);

      const state = useMealStore.getState();
      expect(state.meals).toHaveLength(0);
      expect(state.pendingMeals).toHaveLength(0);
      expect(syncService.deleteMeal).toHaveBeenCalledWith(mockMeal.id);
    });
  });

  describe('Sync Operations', () => {
    it('should sync meals successfully', async () => {
      const { syncService } = await import('../src/services/sync/syncService');
      const { mealStorage } = await import('../src/services/storage/mealStorage');
      
      vi.mocked(syncService.syncMeals).mockResolvedValue({
        success: true,
        changes: [mockMeal],
      });
      
      vi.mocked(mealStorage.getMeals).mockResolvedValue([mockMeal]);
      vi.mocked(mealStorage.getPendingMeals).mockResolvedValue([]);
      vi.mocked(mealStorage.getLastSyncedAt).mockResolvedValue('2025-01-15T12:00:00Z');

      await useMealStore.getState().syncMeals();

      const state = useMealStore.getState();
      expect(state.isLoading).toBe(false);
      expect(state.error).toBeNull();
      expect(syncService.syncMeals).toHaveBeenCalled();
    });

    it('should handle sync errors', async () => {
      const { syncService } = await import('../src/services/sync/syncService');
      
      vi.mocked(syncService.syncMeals).mockResolvedValue({
        success: false,
        error: 'Network error',
      });

      await useMealStore.getState().syncMeals();

      const state = useMealStore.getState();
      expect(state.isLoading).toBe(false);
      expect(state.error).toBe('Network error');
    });
  });

  describe('Weekly Goal Management', () => {
    it('should set weekly goal', async () => {
      const { mealStorage } = await import('../src/services/storage/mealStorage');
      vi.mocked(mealStorage.setWeeklyGoal).mockResolvedValue();

      await useMealStore.getState().setWeeklyGoal(2500);

      const state = useMealStore.getState();
      expect(state.weeklyCalorieGoal).toBe(2500);
      expect(mealStorage.setWeeklyGoal).toHaveBeenCalledWith(2500);
    });

    it('should load weekly goal', async () => {
      const { mealStorage } = await import('../src/services/storage/mealStorage');
      vi.mocked(mealStorage.getWeeklyGoal).mockResolvedValue(3000);

      await useMealStore.getState().loadWeeklyGoal();

      const state = useMealStore.getState();
      expect(state.weeklyCalorieGoal).toBe(3000);
      expect(mealStorage.getWeeklyGoal).toHaveBeenCalled();
    });
  });

  describe('Error Handling', () => {
    it('should set and clear errors', () => {
      const store = useMealStore.getState();
      
      store.setError('Test error');
      expect(useMealStore.getState().error).toBe('Test error');
      
      store.clearError();
      expect(useMealStore.getState().error).toBeNull();
    });

    it('should handle meal addition errors', async () => {
      const { syncService } = await import('../src/services/sync/syncService');
      vi.mocked(syncService.addMeal).mockRejectedValue(new Error('Storage error'));

      await useMealStore.getState().addMeal(validMealData);

      const state = useMealStore.getState();
      expect(state.error).toBe('Storage error');
      expect(state.isLoading).toBe(false);
    });
  });
});
