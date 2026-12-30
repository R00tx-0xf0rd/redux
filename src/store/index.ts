import { configureStore } from "@reduxjs/toolkit";
import { yearReducer } from "./slices/periodSlice";

export const store = configureStore({
    reducer: yearReducer
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch