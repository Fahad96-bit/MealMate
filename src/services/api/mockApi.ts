import { Meal, SyncRequest, SyncResponse } from '../../types';

let mockMeals: Meal[] = [
  {
    id: '1',
    title: 'Sample Breakfast',
    calories: 350,
    protein: 20,
    carbs: 30,
    fat: 15,
    createdAt: '2025-01-15T08:00:00Z',
    updatedAt: '2025-01-15T08:00:00Z',
  },
  {
    id: '2',
    title: 'Sample Lunch',
    calories: 500,
    protein: 25,
    carbs: 45,
    fat: 20,
    createdAt: '2025-01-15T12:00:00Z',
    updatedAt: '2025-01-15T12:00:00Z',
  },
];

let serverTime = new Date().toISOString();

export class MockApi {
  private baseUrl = 'http://localhost:3000';

  async getMeals(): Promise<Meal[]> {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    if (Math.random() < 0.05) {
      throw new Error('Network error: Unable to fetch meals');
    }
    
    return [...mockMeals];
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
      const existingIndex = mockMeals.findIndex(m => m.id === meal.id);
      
      if (existingIndex >= 0) {
        const existing = mockMeals[existingIndex];
        if (new Date(meal.updatedAt) > new Date(existing.updatedAt)) {
          mockMeals[existingIndex] = meal;
          applied.push(meal.id);
          changes.push(meal);
        } else {
          changes.push(existing);
        }
      } else {
        mockMeals.push(meal);
        applied.push(meal.id);
        changes.push(meal);
      }
    }

    if (since) {
      const sinceDate = new Date(since);
      const recentChanges = mockMeals.filter(meal => 
        new Date(meal.updatedAt) > sinceDate
      );
      changes.push(...recentChanges);
    }

    return {
      applied,
      changes,
      serverTime,
    };
  }

  resetMockData(): void {
    mockMeals = [];
    serverTime = new Date().toISOString();
  }

  addMockMeal(meal: Meal): void {
    mockMeals.push(meal);
  }
}

export const mockApi = new MockApi();
