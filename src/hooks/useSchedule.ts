import { useEffect, useState, useCallback, useRef } from "react";
import { scheduleApi, ScheduleTask, NewTask } from "@/services/scheduleApi";

const STORAGE_KEY = "mindrift_schedule_tasks";

const DEFAULT_TASKS: any[] = [
  {
    _id: "mock_t1",
    title: "Morning Meditation",
    date: new Date().toISOString().slice(0, 10),
    time: "08:00",
    priority: "Medium",
    category: "Meditation",
    completed: false,
    reminder: true,
    repeat: "Daily"
  },
  {
    _id: "mock_t2",
    title: "Hydration Check",
    date: new Date().toISOString().slice(0, 10),
    time: "12:00",
    priority: "Low",
    category: "Water",
    completed: false,
    reminder: false,
    repeat: "Daily"
  },
  {
    _id: "mock_t3",
    title: "Focus Work Block",
    date: new Date().toISOString().slice(0, 10),
    time: "14:00",
    priority: "High",
    category: "Work",
    completed: false,
    reminder: true,
    repeat: "None"
  }
];

function loadLocalTasks(): any[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_TASKS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_TASKS;
  } catch {
    return DEFAULT_TASKS;
  }
}

function saveLocalTasks(tasks: ScheduleTask[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {}
}

export type { ScheduleTask, NewTask, Priority, Category, RepeatType } from "@/services/scheduleApi";

export function useSchedule() {
  const [tasks, setTasks] = useState<ScheduleTask[]>(loadLocalTasks);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const reminderTimers = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  const today = new Date().toISOString().slice(0, 10);

  const todayTasks = tasks
    .filter((t) => t.date === today)
    .sort((a, b) => a.time.localeCompare(b.time));

  const upcomingTasks = tasks
    .filter((t) => t.date > today)
    .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));

  const completedTasks = tasks.filter((t) => t.completed);

  // Fetch from backend
  const fetchTasks = useCallback(async () => {
    const token = localStorage.getItem("token");
    if (!token) { setLoading(false); return; }
    setLoading(true);
    try {
      const data = await scheduleApi.getAll();
      if (data.length > 0) {
        setTasks(data);
        saveLocalTasks(data);
      } else {
        const local = loadLocalTasks();
        setTasks(local);
        saveLocalTasks(local);
      }
      setError(null);
    } catch (e: any) {
      console.warn("Schedule API unavailable, using local storage", e);
      setError(null); // Silently fallback
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  // Sync tasks to local storage whenever they change
  useEffect(() => {
    saveLocalTasks(tasks);
  }, [tasks]);

  const addTask = useCallback(async (task: NewTask): Promise<ScheduleTask> => {
    const tempId = `local_${Date.now()}`;
    const optimistic: ScheduleTask = { ...task, _id: tempId };
    setTasks((prev) => [...prev, optimistic]);

    try {
      const created = await scheduleApi.create(task);
      setTasks((prev) => prev.map((t) => (t._id === tempId ? created : t)));
      return created;
    } catch {
      // Keep the optimistic task with local ID
      return optimistic;
    }
  }, []);

  const updateTask = useCallback(async (id: string, updates: Partial<NewTask>): Promise<void> => {
    setTasks((prev) => prev.map((t) => (t._id === id ? { ...t, ...updates } : t)));
    try {
      const updated = await scheduleApi.update(id, updates);
      setTasks((prev) => prev.map((t) => (t._id === id ? updated : t)));
    } catch {
      // Keep local changes
    }
  }, []);

  const deleteTask = useCallback(async (id: string): Promise<void> => {
    setTasks((prev) => prev.filter((t) => t._id !== id));
    reminderTimers.current.get(id) && clearTimeout(reminderTimers.current.get(id)!);
    reminderTimers.current.delete(id);
    try {
      await scheduleApi.delete(id);
    } catch {}
  }, []);

  const toggleComplete = useCallback(async (id: string): Promise<void> => {
    const task = tasks.find((t) => t._id === id);
    if (!task) return;
    const newCompleted = !task.completed;
    setTasks((prev) => prev.map((t) => (t._id === id ? { ...t, completed: newCompleted } : t)));
    try {
      await scheduleApi.complete(id, newCompleted);
    } catch {}
  }, [tasks]);

  return {
    tasks,
    todayTasks,
    upcomingTasks,
    completedTasks,
    loading,
    error,
    fetchTasks,
    addTask,
    updateTask,
    deleteTask,
    toggleComplete,
  };
}
