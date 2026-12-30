import type { PeriodType } from "@/store/slices/periodTypes";
import { computedFields, paramsWithNorm } from "@/utils/constants";
import { yearPair } from "@/utils/mock";

const CURRENT_YEAR = 2024;

type Row = PeriodType;
type NormKey = (typeof paramsWithNorm)[number];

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

const computeTotal = (row: Row): number => {
  const fieldsSum = computedFields.reduce((sum, key) => {
    const val = row[key] as number;
    return sum + (paramsWithNorm.includes(key) ? val * row.norm : val);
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
  );

  const prevTotal = prevRow ? computeTotal(prevRow) : 0;
  const prevNorm = prevRow?.norm ?? 1;

  const currentMetrics: RowResult["current"]["metrics"] =
    {} as RowResult["current"]["metrics"];
  const prevMetrics: RowResult["prev"]["metrics"] =
    {} as RowResult["prev"]["metrics"];

  for (const metric of paramsWithNorm) {
    const hours = (row[metric] as number) * row.norm;
    const pct = hours / total;
    const percentHours = parseFloat((row.total_hours * pct).toFixed(2));

    currentMetrics[metric] = { hours, percentHours };

    const prevHours = ((prevRow?.[metric] as number) ?? 0) * prevNorm;
    const prevPct = prevTotal > 0 ? prevHours / prevTotal : 0;
    const prevPercentHours = parseFloat(
      (((prevRow?.total_hours as number) ?? 0) * prevPct).toFixed(2),
    );

    prevMetrics[metric] = { hours: prevHours, percentHours: prevPercentHours };
  }

  results.push({
    month: row.month,
    year: row.year,
    current: { total, metrics: currentMetrics },
    prev: { total: prevTotal, metrics: prevMetrics },
  });
}

console.log(JSON.stringify(results, null, 2));
