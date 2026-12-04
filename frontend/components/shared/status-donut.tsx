"use client";

import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { STATUS_META } from "@/lib/utils/status";
import type { Deal, DealStatus } from "@/lib/services/codecourt";

const COLOR: Record<string, string> = {
  muted: "#929bad",
  primary: "#8b7cff",
  warning: "#f5b942",
  success: "#36d399",
  danger: "#f87171",
};

export function StatusDonut({ deals }: { deals: Deal[] }) {
  const counts = new Map<DealStatus, number>();
  for (const d of deals) counts.set(d.status, (counts.get(d.status) ?? 0) + 1);
  const data = [...counts.entries()].map(([status, value]) => ({
    name: STATUS_META[status].label,
    value,
    color: COLOR[STATUS_META[status].tone],
  }));

  if (data.length === 0) {
    return <div className="flex h-44 items-center justify-center text-sm text-muted">No data yet</div>;
  }

  return (
    <div>
      <div className="h-44">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" innerRadius={48} outerRadius={70} paddingAngle={3} stroke="none">
              {data.map((d, i) => <Cell key={i} fill={d.color} />)}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-3 space-y-1.5">
        {data.map((d) => (
          <div key={d.name} className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: d.color }} />
              <span className="text-muted">{d.name}</span>
            </span>
            <span className="font-medium">{d.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
