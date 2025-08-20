"use client";

import { memo } from "react";
import {
  AreaChart as RechartsAreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  TooltipProps,
} from "recharts";
import { cn } from "@/lib/utils";

interface DataPoint {
  [key: string]: string | number;
}

interface Series {
  dataKey: string;
  name: string;
  color?: string;
  fillOpacity?: number;
}

interface AreaChartProps {
  data: DataPoint[];
  series: Series[];
  height?: number;
  className?: string;
  showGrid?: boolean;
  showLegend?: boolean;
  showTooltip?: boolean;
  variant?: "inCardSmall" | "inCardMedium" | "inCardLarge";
  stacked?: boolean;
}

// Chart color palette from chart.json
const chartColors = {
  blue: "#2F7BFF",
  amber: "#FFB020", 
  purple: "#7B61FF",
  pink: "#F15BB5",
  teal: "#1FBF74",
};

const colorPalette = [
  chartColors.blue,
  chartColors.amber,
  chartColors.purple,
  chartColors.pink,
  chartColors.teal,
];

// Custom tooltip component
const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ name: string; value: number; color: string }>; label?: string }) => {
  if (!active || !payload || !payload.length) return null;

  return (
    <div className="bg-white border border-border rounded-lg shadow-dropdown p-3">
      <p className="text-sm font-medium text-text-primary mb-2">{label}</p>
      {payload.map((entry, index: number) => (
        <div key={index} className="flex items-center gap-2 text-sm">
          <div 
            className="w-2 h-2 rounded-full" 
            style={{ backgroundColor: entry.color }}
          />
          <span className="text-text-secondary">{entry.name}:</span>
          <span className="font-medium text-text-primary">{entry.value}</span>
        </div>
      ))}
    </div>
  );
};

// Custom legend component
const CustomLegend = (props: { payload?: Array<{ value: string; color: string }> }) => {
  const { payload } = props;
  
  return (
    <div className="flex items-center justify-end gap-3 mb-3 text-xs">
      {payload?.map((entry, index: number) => (
        <div key={index} className="flex items-center gap-1">
          <div 
            className="w-2 h-2 rounded-full" 
            style={{ backgroundColor: entry.color }}
          />
          <span className="text-text-secondary font-semibold">{entry.value}</span>
        </div>
      ))}
    </div>
  );
};

// Format compact numbers
const formatCompactNumber = (value: number) => {
  if (value >= 1000000) {
    return (value / 1000000).toFixed(1) + "M";
  }
  if (value >= 1000) {
    return (value / 1000).toFixed(1) + "K";
  }
  return value.toString();
};

export const AreaChart = memo(function AreaChart({
  data,
  series,
  height = 200,
  className,
  showGrid = true,
  showLegend = true,
  showTooltip = true,
  variant = "inCardMedium",
  stacked = false,
}: AreaChartProps) {
  // Height variants are handled by container, chart uses 100%

  return (
    <div className={cn("w-full", className)}>
      {showLegend && (
        <CustomLegend 
          payload={series.map((s, i) => ({ 
            value: s.name, 
            color: s.color || colorPalette[i % colorPalette.length] 
          }))} 
        />
      )}
      
      <ResponsiveContainer width="100%" height={height}>
        <RechartsAreaChart
          data={data}
          margin={{
            top: 12,
            right: 16,
            bottom: 24,
            left: 16,
          }}
        >
          <defs>
            {series.map((seriesItem, index) => {
              const color = seriesItem.color || colorPalette[index % colorPalette.length];
              return (
                <linearGradient key={seriesItem.dataKey} id={`gradient-${seriesItem.dataKey}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={color} stopOpacity={0.15} />
                  <stop offset="50%" stopColor={color} stopOpacity={0.08} />
                  <stop offset="100%" stopColor={color} stopOpacity={0.01} />
                </linearGradient>
              );
            })}
          </defs>
          
          {showGrid && (
            <CartesianGrid 
              strokeDasharray="4 6"
              stroke="#E9ECF1"
              strokeOpacity={0.8}
              horizontal={true}
              vertical={false}
            />
          )}
          
          <XAxis 
            dataKey="x"
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: "#4A4F57", fontWeight: 600 }}
            tickMargin={8}
          />
          
          <YAxis 
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: "#4A4F57", fontWeight: 600 }}
            tickMargin={8}
            tickFormatter={formatCompactNumber}
          />
          
          {showTooltip && (
            <Tooltip 
              content={<CustomTooltip />}
              cursor={{ 
                stroke: "#CBD5E1", 
                strokeWidth: 1,
              }}
            />
          )}

          {series.map((seriesItem, index) => {
            const color = seriesItem.color || colorPalette[index % colorPalette.length];
            
            return (
              <Area
                key={seriesItem.dataKey}
                dataKey={seriesItem.dataKey}
                stackId={stacked ? "1" : undefined}
                stroke={color}
                strokeWidth={2}
                fill={`url(#gradient-${seriesItem.dataKey})`}
                fillOpacity={seriesItem.fillOpacity || 1}
                type="monotone"
                dot={false}
                activeDot={{ 
                  r: 3, 
                  fill: color,
                  strokeWidth: 0,
                }}
              />
            );
          })}
        </RechartsAreaChart>
      </ResponsiveContainer>
    </div>
  );
});