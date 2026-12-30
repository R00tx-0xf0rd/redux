import type { RootState } from "@/store";
import { paramsWithNorm, type ParamWithNorm } from "@/utils/constants";
import { createSelector } from "@reduxjs/toolkit";

// type WoOvertimeKeys = Omit<PeriodType, "overtime">;

export const periodRawSelector = (state: RootState) => state.periods;
export const periodStatusSelector = (state: RootState) => state.status;

export const yearSelector = createSelector(
  [periodRawSelector, (_state: RootState, baseYear: number) => baseYear],
  (periods, baseYear) => {
    return periods?.filter((item) => item.year === baseYear);
  },
);

export const normParamsSelector = createSelector(
  [periodRawSelector, (_state: RootState, baseYear: number) => baseYear],
  (periods, baseYear) => {
    const prev = periods?.filter((period) => period.year === baseYear - 1);
    const curPeriods = periods?.filter((period) => period.year === baseYear);

    if (!curPeriods) return undefined;

    return curPeriods.map((period) => {
      const hourlyMetrics = {} as Record<ParamWithNorm, number>;
      hourlyMetrics["month"] = period.month;
      for (const param of paramsWithNorm) {
        hourlyMetrics[param] = (period[param] ?? 0) * (period.norm ?? 1);
      }
      const overTimeSum = Object.values(period.overtime)
        .reduce((s, v) => v + s, 0)
        .toFixed(2);
      hourlyMetrics["overtime"] = Number(overTimeSum);
      // console.log(overTimeSum);

      return hourlyMetrics;
    });
  },
);

export const overtimePeriodSelector = createSelector(
  [periodRawSelector, (_state: RootState, _year: number) => _year],
  (periods, _year) => {
    return periods
      ?.filter((data) => data.year === _year)
      .map(({ overtime, ...rest }) => ({
        year: rest.year,
        month: rest.month,
        ...overtime,
        sum: Object.values(overtime)
          .reduce((acc, value) => acc + value)
          .toFixed(2),
      }));
  },
);
