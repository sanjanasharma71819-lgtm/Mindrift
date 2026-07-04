export const moodWeekly = [
  { day: "Mon", mood: 7, stress: 4, productivity: 6 },
  { day: "Tue", mood: 6, stress: 5, productivity: 7 },
  { day: "Wed", mood: 8, stress: 3, productivity: 8 },
  { day: "Thu", mood: 5, stress: 7, productivity: 5 },
  { day: "Fri", mood: 9, stress: 2, productivity: 9 },
  { day: "Sat", mood: 8, stress: 3, productivity: 7 },
  { day: "Sun", mood: 9, stress: 2, productivity: 6 },
];

export const moodMonthly = Array.from({ length: 30 }, (_, i) => ({
  day: `${i + 1}`,
  mood: Math.round(5 + Math.sin(i / 3) * 2 + Math.random() * 1.5),
  stress: Math.round(5 - Math.sin(i / 4) * 2 + Math.random() * 1.5),
  productivity: Math.round(6 + Math.cos(i / 3) * 2 + Math.random()),
}));

export const stats = {
  mood: { value: "Calm", emoji: "😌", delta: "+12%" },
  stress: { value: 24, label: "Low", delta: "-8%" },
  xp: { value: 4820, level: 12, nextLevel: 5000 },
  streak: { value: 14, best: 23 },
};

export const chatHistory = [
  { id: 1, role: "ai", text: "Hi Aarav 👋 I sensed a small dip in your energy this afternoon. Want to talk about it?", time: "2:14 PM" },
  { id: 2, role: "user", text: "Yeah, I had a tough meeting and feel a bit drained.", time: "2:15 PM" },
  { id: 3, role: "ai", text: "That makes sense. Difficult conversations can pull a lot of focus. Was it about a specific decision or interpersonal?", time: "2:15 PM" },
  { id: 4, role: "user", text: "Interpersonal — disagreement with a teammate.", time: "2:16 PM" },
  { id: 5, role: "ai", text: "Got it. Let's reframe it together. On a scale of 1–10, how charged does this feel right now?", time: "2:16 PM" },
];

export const badges = [
  { id: 1, name: "First Reflection", desc: "Completed your first check-in", icon: "🌱", earned: true },
  { id: 2, name: "Week Warrior", desc: "7-day streak", icon: "🔥", earned: true },
  { id: 3, name: "Mind Mapper", desc: "Logged 30 moods", icon: "🧠", earned: true },
  { id: 4, name: "Zen Master", desc: "Stress under 30 for 14 days", icon: "🧘", earned: true },
  { id: 5, name: "Insight Seeker", desc: "50 AI chats", icon: "💬", earned: false },
  { id: 6, name: "Night Owl", desc: "10 late-night reflections", icon: "🦉", earned: false },
  { id: 7, name: "Sunrise Soul", desc: "Morning check-ins x 20", icon: "🌅", earned: true },
  { id: 8, name: "Legend", desc: "100-day streak", icon: "👑", earned: false },
];

export const achievements = [
  { title: "Reflections logged", value: 86, total: 100 },
  { title: "Chats completed", value: 42, total: 50 },
  { title: "Mindful minutes", value: 540, total: 600 },
];

export const user = {
  name: "Aarav Sharma",
  email: "aarav@mindrift.ai",
  joined: "March 2025",
  bio: "Building calmer habits with the help of an AI that actually listens.",
  avatar: "AS",
};

export const testimonials = [
  { name: "Lena R.", role: "Product Designer", text: "MINDRIFT noticed my burnout before I did. Honestly uncanny — and exactly what I needed.", avatar: "LR" },
  { name: "Daniel K.", role: "Software Engineer", text: "It's like journaling with a friend who remembers everything and never judges.", avatar: "DK" },
  { name: "Priya M.", role: "Founder", text: "The mood analytics changed how I structure my week. My stress is down 40%.", avatar: "PM" },
];
