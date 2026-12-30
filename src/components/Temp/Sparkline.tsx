import { ResponsiveContainer, LineChart, Line } from "recharts";
import styles from "./Temp.module.scss";

type SparklineProps = {
  prevVal: number;
  curVal: number;
  color: string;
};

const Sparkline = ({ prevVal, curVal, color }: SparklineProps) => {
  const data = [
    { month: "2023", val: prevVal },
    { month: "2024", val: curVal },
  ];

  return (
    <div className={styles.sparkline}>
      <ResponsiveContainer width="100%" height={28}>
        <LineChart data={data}>
          <Line
            type="monotone"
            dataKey="val"
            stroke={color}
            strokeWidth={1.5}
            dot={{ r: 2.5 }}
            animationDuration={300}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default Sparkline;
