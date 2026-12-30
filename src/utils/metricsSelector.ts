import type { RootState } from "@/store";
import type { Period } from "@/store/slices/periodTypes";
import { computedFields, paramsWithNorm } from "@/utils/constants";
import { createSelector } from "@reduxjs/toolkit";

// пустой массив-константа: без него каждый рендер вернёт новый [] и сломает мемоизацию
const EMPTY: Period[] = [];

export type NormKey = (typeof computedFields)[number] | "overtime";

export type RowResult = {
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

const round2 = (n: number): number => Number(n.toFixed(2));

const sumOvertime = (overtime: Period["overtime"]): number =>
  Object.values(overtime).reduce((s, v) => s + v, 0);

const computeTotal = (row: Period): number => {
  const fieldsSum = computedFields.reduce((sum, key) => {
    const val = row[key];
    return (
      sum +
      (paramsWithNorm.includes(key as (typeof paramsWithNorm)[number])
        ? val * row.norm
        : val)
    );
  }, 0);

  return fieldsSum + sumOvertime(row.overtime);
};

const selectRaw = (state: RootState): Period[] => state.periods ?? EMPTY;

const buildResults = (
  rows: Period[],
  year: number,
  startMonth: number,
  endMonth: number,
): RowResult[] => {
  const curRows = rows
    .filter((r) => r.year === year && r.month >= startMonth && r.month <= endMonth)
    .sort((a, b) => a.month - b.month);

  const prevByMonth = new Map<number, Period>();
  for (const r of rows) {
    if (r.year === year - 1) {
      prevByMonth.set(r.month, r);
    }
  }

  const results: RowResult[] = [];

  for (const cur of curRows) {
    const total = computeTotal(cur);

    const prev = prevByMonth.get(cur.month) ?? null;
    const prevTotal = prev ? computeTotal(prev) : 0;
    const prevNorm = prev?.norm ?? 1;

    const currentMetrics: RowResult["current"]["metrics"] =
      {} as RowResult["current"]["metrics"];
    const prevMetrics: RowResult["prev"]["metrics"] =
      {} as RowResult["prev"]["metrics"];

    const curOvertime = round2(sumOvertime(cur.overtime));
    const overtimePct = total > 0 ? curOvertime / total : 0;
    const overTimeHours = round2(cur.total_hours * overtimePct);

    const prevOvertime = prev ? round2(sumOvertime(prev.overtime)) : 0;
    const prevOvertimePct = prevTotal > 0 ? prevOvertime / prevTotal : 0;
    const prevOverTimeHours = prev
      ? round2(prev.total_hours * prevOvertimePct)
      : 0;

    for (const metric of computedFields) {
      const hours = paramsWithNorm.includes(
        metric as (typeof paramsWithNorm)[number],
      )
        ? cur[metric] * cur.norm
        : cur[metric];

      const pct = total > 0 ? hours / total : 0;
      const percentHours = round2(cur.total_hours * pct);

      currentMetrics[metric] = { hours, percentHours };

      const prevHours = prev
        ? paramsWithNorm.includes(metric as (typeof paramsWithNorm)[number])
          ? prev[metric] * prevNorm
          : prev[metric]
        : 0;

      const prevPct = prevTotal > 0 ? prevHours / prevTotal : 0;
      const prevPercentHours = prev ? round2(prev.total_hours * prevPct) : 0;

      prevMetrics[metric] = {
        hours: prevHours,
        percentHours: prevPercentHours,
      };
    }

    currentMetrics["overtime"] = {
      hours: curOvertime,
      percentHours: overTimeHours,
    };
    prevMetrics["overtime"] = {
      hours: prevOvertime,
      percentHours: prevOverTimeHours,
    };

    results.push({
      month: cur.month,
      year: cur.year,
      current: { total, metrics: currentMetrics },
      prev: { total: prevTotal, metrics: prevMetrics },
    });
  }

  return results;
};

export const selectYearMetrics = createSelector(
  [selectRaw, (_state: RootState, year: number) => year],
  (rows, year) => buildResults(rows, year, 1, 12),
  { memoizeOptions: { maxSize: 5 } },
);

export const selectPeriodMetrics = createSelector(
  [
    selectRaw,
    (_state: RootState, year: number) => year,
    (_state: RootState, _year: number, startMonth: number, endMonth: number) =>
      startMonth,
    (_state: RootState, _year: number, _startMonth: number, endMonth: number) =>
      endMonth,
  ],
  (rows, year, startMonth, endMonth) =>
    buildResults(rows, year, startMonth, endMonth),
  { memoizeOptions: { maxSize: 5 } },
);
