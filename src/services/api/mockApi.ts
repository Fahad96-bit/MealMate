import { Meal, SyncRequest, SyncResponse } from '../../types';

let serverTime = new Date().toISOString();

export class MockApi {

  async getMeals(): Promise<Meal[]> {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    if (Math.random() < 0.05) {
      throw new Error('Network error: Unable to fetch meals');
    }
    
    return [];
  }

  async syncMeals(request: SyncRequest): Promise<SyncResponse> {
    await new Promise(resolve => setTimeout(resolve, 800));
    
    if (Math.random() < 0.05) {
      throw new Error('Network error: Unable to sync meals');
    }

    const { upserts, since } = request;
    const applied: string[] = [];
    const changes: Meal[] = [];

    serverTime = new Date().toISOString();

    for (const meal of upserts) {
      applied.push(meal.id);
      changes.push(meal);
    }

    return {
      applied,
      changes,
      serverTime,
    };
  }

  resetMockData(): void {
    serverTime = new Date().toISOString();
  }
}

export const mockApi = new MockApi();
