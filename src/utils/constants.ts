export const paramsWithNorm = [
  "human_hours",
  "vacations",
  "diseases",
  "distractions",
  "business_trips",
  "outside_depots",
  "doublers",
  "training_vacations",
] as const;

export const computedFields = [
  "human_hours",
  "pass_follow",
  "rez_follow",
  "wait_follow",
  "vacations",
  "diseases",
  "distractions",
  "business_trips",
  "outside_depots",
  "doublers",
  "training_vacations",
  // "overtime",
] as const;

export type ParamWithNorm =
  | (typeof paramsWithNorm)[number]
  | "month"
  | "overtime";
