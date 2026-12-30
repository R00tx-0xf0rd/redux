import type { RootState } from "@/store";
import type { NormKey, RowResult } from "@/utils/metricsSelector";
import { selectPeriodMetrics } from "@/utils/metricsSelector";
import { useSelector } from "react-redux";
import styles from "./Temp.module.scss";

const FIELD_NAMES: Record<string, string> = {
  human_hours: "Чел-часы",
  pass_follow: "Пасс. след",
  rez_follow: "Рез. след",
  wait_follow: "Ожид. след",
  vacations: "Отпуска",
  diseases: "Болезни",
  distractions: "Отвлечения",
  business_trips: "Командировки",
  outside_depots: "Вн. депо",
  doublers: "Дублеры",
  training_vacations: "Уч. отпуска",
  overtime: "Сверхурочные",
};

const MONTH_NAMES = [
  "Январь", "Февраль", "Март", "Апрель", "Май", "Июнь",
  "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь",
];

type MonthTableProps = {
  label: string;
  data: RowResult["current"];
};

const MonthTable = ({ label, data }: MonthTableProps) => {
  const metrics: NormKey[] = Object.keys(data.metrics) as NormKey[];

  return (
    <table className={styles.table}>
      <thead>
        <tr>
          <th className={styles["name-col"]}>{label}</th>
          <th>Часы</th>
          <th>%-часы</th>
        </tr>
      </thead>
      <tbody>
        {metrics.map((key) => (
          <tr key={key}>
            <td className={styles["name-col"]}>
              {FIELD_NAMES[key] || key}
            </td>
            <td>{data.metrics[key].hours}</td>
            <td>{data.metrics[key].percentHours}</td>
          </tr>
        ))}
        <tr className={styles["row-total"]}>
          <td className={styles["name-col"]}>Итого</td>
          <td>{data.total}</td>
          <td></td>
        </tr>
      </tbody>
    </table>
  );
};

type ComparisonTableProps = {
  current: RowResult["current"];
  prev: RowResult["prev"];
};

const ComparisonTable = ({ current, prev }: ComparisonTableProps) => {
  const metrics: NormKey[] = Object.keys(current.metrics) as NormKey[];

  return (
    <table className={styles["table-compare"]}>
      <thead>
        <tr>
          <th className={styles["name-col"]}>Разность</th>
          <th>%</th>
          <th>Δ</th>
        </tr>
      </thead>
      <tbody>
        {metrics.map((key) => {
          const curVal = current.metrics[key].percentHours;
          const prevVal = prev.metrics[key].percentHours;
          const diff = Number((curVal - prevVal).toFixed(2));
          const pct = prevVal !== 0 ? Number(((diff / prevVal) * 100).toFixed(2)) : 0;
          const isUp = diff > 0;
          const isDown = diff < 0;

          return (
            <tr key={key} className={isUp ? styles["up"] : isDown ? styles["down"] : ""}>
              <td>{diff.toFixed(2)}</td>
              <td>{pct.toFixed(2)}</td>
              <td>{isUp ? "↑" : isDown ? "↓" : "—"}</td>
            </tr>
          );
        })}
        <tr className={styles["row-total"]}>
          {(() => {
            const curTotalPct = Object.values(current.metrics).reduce((s, v) => s + v.percentHours, 0);
            const prevTotalPct = Object.values(prev.metrics).reduce((s, v) => s + v.percentHours, 0);
            const diff = Number((curTotalPct - prevTotalPct).toFixed(2));
            const pct = prevTotalPct !== 0 ? Number(((diff / prevTotalPct) * 100).toFixed(2)) : 0;
            return (
              <>
                <td>{diff.toFixed(2)}</td>
                <td>{pct.toFixed(2)}</td>
                <td>{diff > 0 ? "↑" : diff < 0 ? "↓" : "—"}</td>
              </>
            );
          })()}
        </tr>
      </tbody>
    </table>
  );
};

const Temp = () => {
  const currentYear = 2024;
  const prevYear = 2023;

  const data = useSelector((s: RootState) =>
    selectPeriodMetrics(s, currentYear, 1, 12),
  );

  if (!data?.length) return null;

  return (
    <div className={styles.container}>
      <h3>Параметры</h3>
      {data.map((item) => (
        <div key={item.month} className={styles["month-row"]}>
          <h4>{MONTH_NAMES[item.month - 1]}</h4>
          <div className={styles["tables-row"]}>
            <MonthTable label={`${prevYear} г.`} data={item.prev} />
            <MonthTable label={`${currentYear} г.`} data={item.current} />
            <ComparisonTable current={item.current} prev={item.prev} />
          </div>
        </div>
      ))}
    </div>
  );
};

export default Temp;
