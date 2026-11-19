import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";

type Props = {
  value: number;
  max?: number;
  label?: string;
  sublabel?: string;
  color?: string;
  size?: number;
};

const RadialGauge = ({
  value,
  max = 100,
  label,
  sublabel,
  color = "#2563eb",
  size = 200,
}: Props) => {
  const pct = Math.max(0, Math.min(100, Math.round((value / max) * 100)));
  const data = [
    { name: "value", value: pct },
    { name: "rest", value: 100 - pct },
  ];

  return (
    <div className="flex flex-col items-center justify-center" style={{ minHeight: size }}>
      <div className="relative" style={{ width: size, height: size }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              cx="50%"
              cy="50%"
              innerRadius={size * 0.36}
              outerRadius={size * 0.46}
              startAngle={90}
              endAngle={-270}
              paddingAngle={0}
              stroke="none"
            >
              <Cell fill={color} />
              <Cell fill="#e5e7eb" />
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold text-gray-800">{pct}%</span>
          {sublabel && <span className="text-xs text-gray-400 mt-1">{sublabel}</span>}
        </div>
      </div>
      {label && <span className="mt-3 text-sm font-medium text-gray-600">{label}</span>}
    </div>
  );
};

export default RadialGauge;
