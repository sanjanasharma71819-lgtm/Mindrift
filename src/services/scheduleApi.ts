import { request, cachingRequest } from "./api";

export type Priority = "Low" | "Medium" | "High";
export type Category =
  | "Study"
  | "Exercise"
  | "Meditation"
  | "Water"
  | "Sleep"
  | "Personal"
  | "Work";
export type RepeatType = "None" | "Daily" | "Weekly";

export interface ScheduleTask {
  _id: string;
  userId?: string;
  title: string;
  description?: string;
  date: string; // ISO date string YYYY-MM-DD
  time: string; // HH:MM
  priority: Priority;
  category: Category;
  completed: boolean;
  reminder: boolean;
  repeat: RepeatType;
  createdAt?: string;
  updatedAt?: string;
}

export type NewTask = Omit<ScheduleTask, "_id" | "userId" | "createdAt" | "updatedAt">;

export const scheduleApi = {
  getAll: (): Promise<ScheduleTask[]> =>
    cachingRequest<any>("/schedule").then((data) => {
      const arr = Array.isArray(data)
        ? data
        : (data?.tasks ?? data?.data ?? []);
      return arr as ScheduleTask[];
    }).catch(() => []),

  create: (task: NewTask): Promise<ScheduleTask> =>
    request<any>("/schedule", {
      method: "POST",
      body: JSON.stringify(task),
    }).then((data) => data?.task ?? data),

  update: (id: string, updates: Partial<NewTask>): Promise<ScheduleTask> =>
    request<any>(`/schedule/${id}`, {
      method: "PUT",
      body: JSON.stringify(updates),
    }).then((data) => data?.task ?? data),

  delete: (id: string): Promise<void> =>
    request<any>(`/schedule/${id}`, { method: "DELETE" }).then(() => undefined),

  complete: (id: string, completed: boolean): Promise<ScheduleTask> =>
    request<any>(`/schedule/${id}`, {
      method: "PUT",
      body: JSON.stringify({ completed }),
    }).then((data) => data?.task ?? data),
};
