import type { PeriodType as Period } from "@/store/slices/periodTypes";
import { computedFields, paramsWithNorm } from "@/utils/constants";
import { yearPair } from "@/utils/mock";

const CURRENT_YEAR = 2024;

type NormKey = (typeof computedFields)[number] | "overtime";

type RowResult = {
  month: number;
  year: number;
  current: {
    total: number;
    metrics: Record<NormKey, { hours: number; percentHours: number }>;
  };
  prev: {
    total: number;
    metrics: Record<NormKey, { hours: number; percentHours: number }>;
  };
};

const computeTotal = (row: Period): number => {
  const fieldsSum = computedFields.reduce((sum, key) => {
    const val = row[key] as number;
    return (
      sum +
      (paramsWithNorm.includes(key as (typeof paramsWithNorm)[number])
        ? val * row.norm
        : val)
    );
  }, 0);

  const overtimeSum = (Object.values(row.overtime) as number[]).reduce(
    (sum, v) => sum + v,
    0,
  );

  return fieldsSum + overtimeSum;
};

const results: RowResult[] = [];

for (const row of yearPair) {
  if (row.year !== CURRENT_YEAR) continue;

  const total = computeTotal(row);

  const prevRow = yearPair.find(
    (r) => r.year === CURRENT_YEAR - 1 && r.month === row.month,
  )!;

  const prevTotal = prevRow ? computeTotal(prevRow) : 0;
  const prevNorm = prevRow?.norm ?? 1;

  const currentMetrics: RowResult["current"]["metrics"] =
    {} as RowResult["current"]["metrics"];
  const prevMetrics: RowResult["prev"]["metrics"] =
    {} as RowResult["prev"]["metrics"];

  const overTime = Number(
    Object.values(row["overtime"])
      .reduce<number>((s, v) => s + v, 0)
      .toFixed(2),
  );
  const overtimePct = overTime / total;
  const overTimeHours = Number((row["total_hours"] * overtimePct).toFixed(2));

  const prevOverTime = Number(
    Object.values(prevRow["overtime"])
      .reduce<number>((s, v) => s + v, 0)
      .toFixed(2),
  );

  const prevOvertimePct = prevOverTime / prevTotal;
  const prevOverTimeHours = Number(
    (prevRow["total_hours"] * prevOvertimePct).toFixed(2),
  );

  for (const metric of computedFields) {
    const hours = paramsWithNorm.includes(
      metric as (typeof paramsWithNorm)[number],
    )
      ? (row[metric] as number) * row.norm
      : (row[metric] as number);
    const pct = hours / total;
    const percentHours = Number((row.total_hours * pct).toFixed(2));

    currentMetrics[metric] = { hours, percentHours };

    const prevHours = paramsWithNorm.includes(
      metric as (typeof paramsWithNorm)[number],
    )
      ? ((prevRow?.[metric] as number) ?? 0) * prevNorm
      : (prevRow?.[metric] ?? 0);
    const prevPct = prevTotal > 0 ? prevHours / prevTotal : 0;
    const prevPercentHours = Number(
      (((prevRow?.total_hours as number) ?? 0) * prevPct).toFixed(2),
    );

    prevMetrics[metric] = { hours: prevHours, percentHours: prevPercentHours };
  }
  currentMetrics["overtime"] = { hours: overTime, percentHours: overTimeHours };
  prevMetrics["overtime"] = {
    hours: prevOverTime,
    percentHours: prevOverTimeHours,
  };

  results.push({
    month: row.month,
    year: row.year,
    current: { total, metrics: currentMetrics },
    prev: { total: prevTotal, metrics: prevMetrics },
  });
}

console.log(JSON.stringify(results, null, 2));
