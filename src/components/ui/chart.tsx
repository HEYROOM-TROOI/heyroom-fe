"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Area,
  AreaChart,
  Legend,
} from "recharts";

const CHART_COLORS = {
  primary: "#2563eb",
  secondary: "#3b82f6",
  success: "#12b76a",
  warning: "#f79009",
  danger: "#f04438",
  muted: "#98a2b3",
};

interface ChartTooltipProps {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?: string;
}

function ChartTooltip({ active, payload, label }: ChartTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border bg-white p-3 shadow-lg">
      <p className="mb-1.5 text-xs font-medium" style={{ color: "var(--text-primary)" }}>
        {label}
      </p>
      {payload.map((entry, idx) => (
        <div key={idx} className="flex items-center gap-2 text-xs">
          <span className="h-2 w-2 rounded-full" style={{ background: entry.color }} />
          <span style={{ color: "var(--text-secondary)" }}>{entry.name}:</span>
          <span className="font-medium" style={{ color: "var(--text-primary)" }}>
            {entry.value.toLocaleString("vi-VN")}
          </span>
        </div>
      ))}
    </div>
  );
}

interface BarChartComponentProps {
  data: Array<Record<string, string | number>>;
  dataKey: string;
  nameKey: string;
  color?: string;
  height?: number;
  showGrid?: boolean;
  showAxis?: boolean;
}

export function BarChartComponent({
  data,
  dataKey,
  nameKey,
  color = CHART_COLORS.primary,
  height = 200,
  showGrid = true,
  showAxis = true,
}: BarChartComponentProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} barSize={32}>
        {showGrid && (
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="var(--border-subtle)"
            vertical={false}
          />
        )}
        {showAxis && (
          <>
            <XAxis
              dataKey={nameKey}
              tick={{ fontSize: 12, fill: "var(--text-muted)" }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 12, fill: "var(--text-muted)" }}
              axisLine={false}
              tickLine={false}
              width={32}
            />
          </>
        )}
        <Tooltip content={<ChartTooltip />} cursor={{ fill: "var(--surface-subtle)" }} />
        <Bar dataKey={dataKey} name={dataKey} fill={color} />
      </BarChart>
    </ResponsiveContainer>
  );
}

interface LineChartComponentProps {
  data: Array<Record<string, string | number>>;
  dataKey: string;
  nameKey: string;
  color?: string;
  height?: number;
  showGrid?: boolean;
  showAxis?: boolean;
}

export function LineChartComponent({
  data,
  dataKey,
  nameKey,
  color = CHART_COLORS.primary,
  height = 200,
  showGrid = true,
  showAxis = true,
}: LineChartComponentProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data}>
        {showGrid && (
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="var(--border-subtle)"
            vertical={false}
          />
        )}
        {showAxis && (
          <>
            <XAxis
              dataKey={nameKey}
              tick={{ fontSize: 12, fill: "var(--text-muted)" }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 12, fill: "var(--text-muted)" }}
              axisLine={false}
              tickLine={false}
              width={32}
            />
          </>
        )}
        <Tooltip content={<ChartTooltip />} />
        <Line
          type="monotone"
          dataKey={dataKey}
          name={dataKey}
          stroke={color}
          strokeWidth={2}
          dot={{ r: 4, fill: color }}
          activeDot={{ r: 6 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

interface AreaChartComponentProps {
  data: Array<Record<string, string | number>>;
  dataKey: string;
  nameKey: string;
  color?: string;
  height?: number;
  showGrid?: boolean;
  showAxis?: boolean;
}

export function AreaChartComponent({
  data,
  dataKey,
  nameKey,
  color = CHART_COLORS.primary,
  height = 200,
  showGrid = true,
  showAxis = true,
}: AreaChartComponentProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data}>
        {showGrid && (
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="var(--border-subtle)"
            vertical={false}
          />
        )}
        {showAxis && (
          <>
            <XAxis
              dataKey={nameKey}
              tick={{ fontSize: 12, fill: "var(--text-muted)" }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 12, fill: "var(--text-muted)" }}
              axisLine={false}
              tickLine={false}
              width={32}
            />
          </>
        )}
        <Tooltip content={<ChartTooltip />} />
        <defs>
          <linearGradient id={`gradient-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={color} stopOpacity={0.2} />
            <stop offset="95%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <Area
          type="monotone"
          dataKey={dataKey}
          name={dataKey}
          stroke={color}
          strokeWidth={2}
          fill={`url(#gradient-${dataKey})`}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

const PIE_COLORS = [
  CHART_COLORS.primary,
  CHART_COLORS.success,
  CHART_COLORS.warning,
  CHART_COLORS.danger,
  CHART_COLORS.muted,
];

interface PieChartComponentProps {
  data: Array<{ name: string; value: number }>;
  colors?: string[];
  height?: number;
  showLegend?: boolean;
}

export function PieChartComponent({
  data,
  colors = PIE_COLORS,
  height = 200,
  showLegend = true,
}: PieChartComponentProps) {
  return (
    <div className="flex items-center gap-4">
      <ResponsiveContainer width="50%" height={height}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={50}
            outerRadius={80}
            paddingAngle={2}
            dataKey="value"
          >
            {data.map((_, index) => (
              <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
            ))}
          </Pie>
          <Tooltip content={<ChartTooltip />} />
        </PieChart>
      </ResponsiveContainer>
      {showLegend && (
        <div className="flex flex-col gap-2">
          {data.map((item, index) => (
            <div key={item.name} className="flex items-center gap-2 text-xs">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ background: colors[index % colors.length] }}
              />
              <span style={{ color: "var(--text-secondary)" }}>{item.name}</span>
              <span className="font-medium" style={{ color: "var(--text-primary)" }}>
                {item.value}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

interface GroupedBarChartProps {
  data: Array<Record<string, string | number>>;
  nameKey: string;
  bars: Array<{ dataKey: string; name: string; color: string }>;
  height?: number;
}

export function GroupedBarChartComponent({
  data,
  nameKey,
  bars,
  height = 200,
}: GroupedBarChartProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} barSize={24}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
        <XAxis
          dataKey={nameKey}
          tick={{ fontSize: 12, fill: "var(--text-muted)" }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fontSize: 12, fill: "var(--text-muted)" }}
          axisLine={false}
          tickLine={false}
          width={32}
        />
        <Tooltip content={<ChartTooltip />} cursor={{ fill: "var(--surface-subtle)" }} />
        <Legend
          wrapperStyle={{ fontSize: 12, paddingTop: 16 }}
          formatter={(value) => (
            <span style={{ color: "var(--text-secondary)" }}>{value}</span>
          )}
        />
        {bars.map((bar) => (
          <Bar key={bar.dataKey} dataKey={bar.dataKey} name={bar.name} fill={bar.color} />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}

export { CHART_COLORS };
