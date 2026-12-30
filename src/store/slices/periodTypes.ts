export type Overtime = {
    pass_: number
    gruz: number
    manevr: number
    household: number
    heaters: number
}

export type OvertimeKeys = keyof Overtime

export type PeriodType = {
    month: number
    year: number
    norm: number
    human_hours: number
    pass_follow: number
    rez_follow: number
    wait_follow: number
    vacations: number
    diseases: number
    distractions: number
    business_trips: number
    outside_depots: number
    doublers: number
    training_vacations: number
    total_hours: number
    overtime: Overtime
}