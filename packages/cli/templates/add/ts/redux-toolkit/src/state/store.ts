import { configureStore, createSlice } from '@reduxjs/toolkit'

/** A count: a slice of the store. Make it your own, or add a slice. */
const countSlice = createSlice({
  name: 'count',
  initialState: 0,
  reducers: {
    incremented: (count) => count + 1,
  },
})

export const { incremented } = countSlice.actions

/** The app's Redux store, which Providers gives every component. */
export const store = configureStore({
  reducer: { count: countSlice.reducer },
})

export type RootState = ReturnType<typeof store.getState>
