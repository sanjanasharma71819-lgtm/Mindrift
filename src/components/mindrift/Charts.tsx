import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const tooltipStyle = {
  background: "rgba(9, 11, 29, 0.95)",
  border: "1px solid rgba(255, 255, 255, 0.1)",
  borderRadius: 12,
  fontSize: 12,
  color: "white",
  boxShadow: "0 10px 25px -5px rgba(6, 8, 24, 0.8)",
};

export function MoodChart({ data }: { data: Array<{ day: string; mood: number; stress?: number }> }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <AreaChart data={data} margin={{ top: 10, right: 10, bottom: 0, left: -20 }}>
        <defs>
          <linearGradient id="moodFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6C63FF" stopOpacity={0.6} />
            <stop offset="100%" stopColor="#8B5CF6" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="stressFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#00D4FF" stopOpacity={0.5} />
            <stop offset="100%" stopColor="#5B8CFF" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="rgba(255, 255, 255, 0.06)" vertical={false} />
        <XAxis dataKey="day" stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} />
        <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} />
        <Tooltip contentStyle={tooltipStyle} />
        <Area type="monotone" dataKey="mood" stroke="#8B5CF6" strokeWidth={3} fill="url(#moodFill)" />
        {data[0]?.stress !== undefined && (
          <Area type="monotone" dataKey="stress" stroke="#00D4FF" strokeWidth={2.5} fill="url(#stressFill)" />
        )}
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function TrendLine({
  data,
  dataKey,
  color = "#7C3AED",
  height = 220,
}: {
  data: Array<Record<string, number | string>>;
  dataKey: string;
  color?: string;
  height?: number;
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 10, right: 10, bottom: 0, left: -20 }}>
        <CartesianGrid stroke="rgba(255, 255, 255, 0.06)" vertical={false} />
        <XAxis dataKey="day" stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} />
        <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} />
        <Tooltip contentStyle={tooltipStyle} />
        <Line type="monotone" dataKey={dataKey} stroke={color === "#7C3AED" ? "#6C63FF" : color} strokeWidth={3} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}
