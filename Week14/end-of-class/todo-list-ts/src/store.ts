import {configureStore} from '@reduxjs/toolkit'
import todosReducer from './features/todosSlice'

export const store = configureStore({
  reducer: {
    todos: todosReducer,
  },
})

// The two lines that make the rest of the app typed.
//
// We do NOT write out the shape of the state by hand. ReturnType<typeof
// store.getState> asks TypeScript what getState already gives back, and it
// works that out from the reducers above. Add a slice tomorrow and RootState
// grows on its own.
export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
