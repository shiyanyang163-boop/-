export interface DailyRecord {
  date: string;
  sleep_minutes: number | null;
  weight: number | null;
}

export interface Meal {
  id: number;
  date: string;
  time: string;
  type: string;
  description: string;
  calories: number;
  image_url: string | null;
}

export async function getDailyData(date: string): Promise<{ record: DailyRecord, meals: Meal[] }> {
  const res = await fetch(`/api/daily/${date}`);
  if (!res.ok) throw new Error('Failed to fetch daily data');
  return res.json();
}

export async function updateDailyRecord(date: string, data: Partial<DailyRecord>): Promise<void> {
  const res = await fetch(`/api/daily/${date}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to update daily record');
}

export async function addMeal(formData: FormData): Promise<{ success: boolean, id: number, image_url: string }> {
  const res = await fetch('/api/meals', {
    method: 'POST',
    body: formData,
  });
  if (!res.ok) throw new Error('Failed to add meal');
  return res.json();
}

export async function deleteMeal(id: number): Promise<void> {
  const res = await fetch(`/api/meals/${id}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error('Failed to delete meal');
}

export async function analyzeMeal(formData: FormData): Promise<{ description: string, calories: number, image_url: string, filename: string }> {
  const res = await fetch('/api/analyze-meal', {
    method: 'POST',
    body: formData,
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || 'Failed to analyze meal');
  }
  return res.json();
}

export async function getTrends(): Promise<DailyRecord[]> {
  const res = await fetch('/api/trends');
  if (!res.ok) throw new Error('Failed to fetch trends');
  return res.json();
}
