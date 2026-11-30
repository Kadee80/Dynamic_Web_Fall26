import {configureStore} from '@reduxjs/toolkit'
import todosReducer from './features/todosSlice'

// One slice this time. The print shop had three, and the shape of the file
// does not change.
export const store = configureStore({
  reducer: {
    todos: todosReducer,
  },
})
