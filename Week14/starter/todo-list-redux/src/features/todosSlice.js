import {createSlice} from '@reduxjs/toolkit'

const todosSlice = createSlice({
  name: 'todos',

  // Three things, and only one of them is the todos. isLoading and error
  // describe the REQUEST, not the data. Keep an eye on them today: by the
  // end of the hour we will be setting them by hand from three different
  // components, and that is the problem next class solves.
  initialState: {
    items: [],
    isLoading: true,
    error: null,
  },

  reducers: {
    // the server answered. Replace the list with what it sent.
    todosLoaded(state, action) {
      state.items = action.payload
      state.isLoading = false
      state.error = null
    },

    loadingFailed(state, action) {
      state.error = action.payload
      state.isLoading = false
    },

    // the payload is the todo the SERVER sent back, with its id already on
    // it. We are not inventing ids on this side.
    todoAdded(state, action) {
      state.items.push(action.payload)
    },

    todoRemoved(state, action) {
      const id = action.payload
      state.items = state.items.filter((todo) => todo.id !== id)
    },

    todoUpdated(state, action) {
      const updated = action.payload
      const todo = state.items.find((item) => item.id === updated.id)

      if (todo) {
        // Immer again. Change the one we found and leave the rest alone.
        todo.title = updated.title
      }
    },
  },
})

export const {
  todosLoaded,
  loadingFailed,
  todoAdded,
  todoRemoved,
  todoUpdated,
} = todosSlice.actions

export const selectTodos = (state) => state.todos.items
export const selectIsLoading = (state) => state.todos.isLoading
export const selectError = (state) => state.todos.error
export const selectTodoCount = (state) => state.todos.items.length

export default todosSlice.reducer
