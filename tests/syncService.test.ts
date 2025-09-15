import { describe, it, expect, beforeEach, vi } from 'vitest';
import { SyncService } from '../src/services/sync/syncService';
import { Meal, PendingMeal } from '../src/types';

vi.mock('../src/services/api/mockApi', () => ({
  mockApi: {
    syncMeals: vi.fn(),
  },
}));

vi.mock('../src/services/storage/mealStorage', () => ({
  mealStorage: {
    getPendingMeals: vi.fn(),
    getMeals: vi.fn(),
    getLastSyncedAt: vi.fn(),
    saveMeals: vi.fn(),
    savePendingMeals: vi.fn(),
    setLastSyncedAt: vi.fn(),
  },
}));

describe('SyncService - Core Logic', () => {
  let syncService: SyncService;
  const mockMeal: Meal = {
    id: '1',
    title: 'Test Meal',
    calories: 500,
    protein: 25,
    carbs: 30,
    fat: 20,
    createdAt: '2025-01-15T08:00:00Z',
    updatedAt: '2025-01-15T08:00:00Z',
  };

  beforeEach(() => {
    syncService = new SyncService();
    vi.clearAllMocks();
  });

  describe('Queueing Logic', () => {
    it('should add meal to pending queue', async () => {
      const { mealStorage } = await import('../src/services/storage/mealStorage');
      vi.mocked(mealStorage.getPendingMeals).mockResolvedValue([]);
      vi.mocked(mealStorage.savePendingMeals).mockResolvedValue();

      await syncService.addMeal(mockMeal);

      expect(mealStorage.getPendingMeals).toHaveBeenCalled();
      expect(mealStorage.savePendingMeals).toHaveBeenCalledWith([
        { ...mockMeal, pending: true }
      ]);
    });

    it('should update existing pending meal', async () => {
      const { mealStorage } = await import('../src/services/storage/mealStorage');
      const existingPending: PendingMeal = { ...mockMeal, pending: true };
      vi.mocked(mealStorage.getPendingMeals).mockResolvedValue([existingPending]);
      vi.mocked(mealStorage.savePendingMeals).mockResolvedValue();
      vi.mocked(mealStorage.getMeals).mockResolvedValue([]);

      const updatedMeal = { ...mockMeal, calories: 600 };
      await syncService.updateMeal(updatedMeal);

      expect(mealStorage.savePendingMeals).toHaveBeenCalledWith([
        { ...updatedMeal, pending: true }
      ]);
    });

    it('should remove meal from queue when deleted', async () => {
      const { mealStorage } = await import('../src/services/storage/mealStorage');
      const pendingMeal: PendingMeal = { ...mockMeal, pending: true };
      vi.mocked(mealStorage.getPendingMeals).mockResolvedValue([pendingMeal]);
      vi.mocked(mealStorage.savePendingMeals).mockResolvedValue();
      vi.mocked(mealStorage.getMeals).mockResolvedValue([mockMeal]);
      vi.mocked(mealStorage.saveMeals).mockResolvedValue();

      await syncService.deleteMeal(mockMeal.id);

      expect(mealStorage.savePendingMeals).toHaveBeenCalledWith([]);
      expect(mealStorage.saveMeals).toHaveBeenCalledWith([]);
    });
  });

  describe('Sync Logic', () => {
    it('should sync pending meals successfully', async () => {
      const { mockApi } = await import('../src/services/api/mockApi');
      const { mealStorage } = await import('../src/services/storage/mealStorage');
      
      const pendingMeal: PendingMeal = { ...mockMeal, pending: true };
      vi.mocked(mealStorage.getPendingMeals).mockResolvedValue([pendingMeal]);
      vi.mocked(mealStorage.getMeals).mockResolvedValue([]);
      vi.mocked(mealStorage.getLastSyncedAt).mockResolvedValue('2025-01-15T00:00:00Z');
      
      vi.mocked(mockApi.syncMeals).mockResolvedValue({
        applied: [mockMeal.id],
        changes: [],
        serverTime: '2025-01-15T12:00:00Z',
      });

      vi.mocked(mealStorage.saveMeals).mockResolvedValue();
      vi.mocked(mealStorage.savePendingMeals).mockResolvedValue();
      vi.mocked(mealStorage.setLastSyncedAt).mockResolvedValue();

      const result = await syncService.syncMeals();

      expect(result.success).toBe(true);
      expect(mockApi.syncMeals).toHaveBeenCalledWith({
        upserts: [mockMeal],
        since: '2025-01-15T00:00:00Z',
      });
    });

    it('should handle sync conflicts with newer wins strategy', async () => {
      const { mockApi } = await import('../src/services/api/mockApi');
      const { mealStorage } = await import('../src/services/storage/mealStorage');
      
      const localMeal = { ...mockMeal, calories: 500 };
      const serverMeal = { ...mockMeal, calories: 600, updatedAt: '2025-01-15T12:00:00Z' };
      const pendingMeal: PendingMeal = { ...mockMeal, pending: true };
      
      vi.mocked(mealStorage.getPendingMeals).mockResolvedValue([pendingMeal]);
      vi.mocked(mealStorage.getMeals).mockResolvedValue([localMeal]);
      vi.mocked(mealStorage.getLastSyncedAt).mockResolvedValue('2025-01-15T00:00:00Z');
      
      vi.mocked(mockApi.syncMeals).mockResolvedValue({
        applied: [pendingMeal.id],
        changes: [serverMeal],
        serverTime: '2025-01-15T12:00:00Z',
      });

      vi.mocked(mealStorage.saveMeals).mockResolvedValue();
      vi.mocked(mealStorage.savePendingMeals).mockResolvedValue();
      vi.mocked(mealStorage.setLastSyncedAt).mockResolvedValue();

      const result = await syncService.syncMeals();

      expect(result.success).toBe(true);
      expect(mealStorage.saveMeals).toHaveBeenCalledWith([serverMeal]);
    });

    it('should handle sync errors gracefully', async () => {
      const { mockApi } = await import('../src/services/api/mockApi');
      const { mealStorage } = await import('../src/services/storage/mealStorage');
      
      const pendingMeal: PendingMeal = { ...mockMeal, pending: true };
      vi.mocked(mealStorage.getPendingMeals).mockResolvedValue([pendingMeal]);
      vi.mocked(mealStorage.getMeals).mockResolvedValue([]);
      vi.mocked(mealStorage.getLastSyncedAt).mockResolvedValue(null);
      
      vi.mocked(mockApi.syncMeals).mockRejectedValue(new Error('Network error'));

      const result = await syncService.syncMeals();

      expect(result.success).toBe(false);
      expect(result.error).toBe('Network error');
    });
  });

  describe('Queue Management', () => {
    it('should track pending count', async () => {
      const { mealStorage } = await import('../src/services/storage/mealStorage');
      const pendingMeals: PendingMeal[] = [
        { ...mockMeal, pending: true },
        { ...mockMeal, id: '2', pending: true },
      ];
      
      vi.mocked(mealStorage.getPendingMeals).mockResolvedValue(pendingMeals);

      const count = await syncService.getPendingCount();
      expect(count).toBe(2);
    });

    it('should prevent concurrent sync operations', async () => {
      const { mockApi } = await import('../src/services/api/mockApi');
      const { mealStorage } = await import('../src/services/storage/mealStorage');
      
      vi.mocked(mealStorage.getPendingMeals).mockResolvedValue([]);
      vi.mocked(mealStorage.getMeals).mockResolvedValue([]);
      vi.mocked(mealStorage.getLastSyncedAt).mockResolvedValue(null);
      
      vi.mocked(mockApi.syncMeals).mockImplementation(() => 
        new Promise(resolve => setTimeout(() => resolve({
          applied: [],
          changes: [],
          serverTime: '2025-01-15T12:00:00Z',
        }), 100))
      );

      const firstSync = syncService.syncMeals();
      const secondSync = syncService.syncMeals();

      const [firstResult, secondResult] = await Promise.all([firstSync, secondSync]);

      expect(firstResult.success).toBe(true);
      expect(secondResult.success).toBe(false);
      expect(secondResult.error).toBe('Sync already in progress');
    });
  });
});
