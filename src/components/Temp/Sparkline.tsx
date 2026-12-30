import type { NormKey } from "@/utils/metricsSelector";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
} from "recharts";
import styles from "./Temp.module.scss";

type SparklineProps = {
  data: { month: string; [key: string]: number }[];
  key_: NormKey;
  color: string;
};

const Sparkline = ({ data, key_, color }: SparklineProps) => {
  const values = data.map((d) => ({ x: d.month, val: Number(d[key_]) }));

  return (
    <div className={styles.sparkline}>
      <ResponsiveContainer width="100%" height={28}>
        <LineChart data={values}>
          <CartesianGrid strokeDasharray="1 1" stroke="#eee" />
          <Line
            type="monotone"
            dataKey="val"
            stroke={color}
            strokeWidth={1.5}
            dot={false}
            animationDuration={300}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default Sparkline;
