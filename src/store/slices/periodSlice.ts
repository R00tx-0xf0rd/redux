import { yearPair } from "@/utils/mock";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type { PeriodType } from "./periodTypes";

type StatePeriod = {
  periods?: PeriodType[];
  status: "idle" | "pending" | "loading" | "reject";
};

const initialState: StatePeriod = {
  periods: yearPair,
  status: "pending",
};

export const getYears = createAsyncThunk(
  "periods/years",
  async (url: string, { rejectWithValue }) => {
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error("failed to fetch data");
      }
      return await response.json();
    } catch (error) {
      if (error instanceof Error) {
        console.log(`error ${error.message}`);
        return rejectWithValue("something went wrong...");
        // throw error;
      }
    }
  },
);

const periodSlice = createSlice({
  name: "yearSlice",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getYears.fulfilled, (state, { payload }) => {
        state.periods = payload;
        state.status = "idle";
      })
      .addCase(getYears.rejected, (state, action) => {
        console.error("XER vam!!!", action.error);
        state.status = "reject";
        state.periods = [];
      });
  },
});

export const yearReducer = periodSlice.reducer;
