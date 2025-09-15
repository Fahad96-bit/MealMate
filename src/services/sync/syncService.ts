import { Meal, PendingMeal, SyncRequest, SyncResponse } from '../../types';
import { mockApi } from '../api/mockApi';
import { mealStorage } from '../storage/mealStorage';

export class SyncService {
  private isOnline = true;
  private syncInProgress = false;

  constructor() {
    this.setupNetworkListener();
  }

  private setupNetworkListener(): void {
    this.isOnline = true;
  }

  async syncMeals(): Promise<{ success: boolean; error?: string; changes?: Meal[] }> {
    if (this.syncInProgress) {
      return { success: false, error: 'Sync already in progress' };
    }

    if (!this.isOnline) {
      return { success: false, error: 'No internet connection' };
    }

    this.syncInProgress = true;

    try {
      const [pendingMeals, currentMeals, lastSyncedAt] = await Promise.all([
        mealStorage.getPendingMeals(),
        mealStorage.getMeals(),
        mealStorage.getLastSyncedAt(),
      ]);

      if (pendingMeals.length === 0) {
        return { success: true, changes: [] };
      }

      const syncRequest: SyncRequest = {
        upserts: pendingMeals.map(({ pending, ...meal }) => meal),
        since: lastSyncedAt,
      };


      const response: SyncResponse = await mockApi.syncMeals(syncRequest);


      const updatedMeals = [...currentMeals];
      const newPendingMeals: PendingMeal[] = [];

      for (const change of response.changes) {
        const existingIndex = updatedMeals.findIndex(m => m.id === change.id);
        if (existingIndex >= 0) {
          updatedMeals[existingIndex] = change;
        } else {
          updatedMeals.push(change);
        }
      }

      for (const pendingMeal of pendingMeals) {
        if (!response.applied.includes(pendingMeal.id)) {
          newPendingMeals.push(pendingMeal);
        }
      }

      await Promise.all([
        mealStorage.saveMeals(updatedMeals),
        mealStorage.savePendingMeals(newPendingMeals),
        mealStorage.setLastSyncedAt(response.serverTime),
      ]);

      this.syncInProgress = false;
      return { 
        success: true, 
        changes: response.changes 
      };

    } catch (error) {
      this.syncInProgress = false;
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown sync error' 
      };
    }
  }

  async addMeal(meal: Meal): Promise<void> {
    const pendingMeal: PendingMeal = { ...meal, pending: true };
    const currentPending = await mealStorage.getPendingMeals();
    const updatedPending = [...currentPending, pendingMeal];
    await mealStorage.savePendingMeals(updatedPending);
  }

  async updateMeal(meal: Meal): Promise<void> {
    const currentMeals = await mealStorage.getMeals();
    const updatedMeals = currentMeals.filter(m => m.id !== meal.id);
    await mealStorage.saveMeals(updatedMeals);

    const currentPending = await mealStorage.getPendingMeals();
    const pendingIndex = currentPending.findIndex(m => m.id === meal.id);
    
    if (pendingIndex >= 0) {
      currentPending[pendingIndex] = { ...meal, pending: true };
      await mealStorage.savePendingMeals(currentPending);
    } else {
      const pendingMeal: PendingMeal = { ...meal, pending: true };
      const updatedPending = [...currentPending, pendingMeal];
      await mealStorage.savePendingMeals(updatedPending);
    }
  }

  async deleteMeal(mealId: string): Promise<void> {
    const currentPending = await mealStorage.getPendingMeals();
    const updatedPending = currentPending.filter(m => m.id !== mealId);
    await mealStorage.savePendingMeals(updatedPending);

    const currentMeals = await mealStorage.getMeals();
    const updatedMeals = currentMeals.filter(m => m.id !== mealId);
    await mealStorage.saveMeals(updatedMeals);
  }

  getPendingCount(): Promise<number> {
    return mealStorage.getPendingMeals().then(meals => meals.length);
  }

  isSyncInProgress(): boolean {
    return this.syncInProgress;
  }

  setOnlineStatus(online: boolean): void {
    this.isOnline = online;
  }
}

export const syncService = new SyncService();
