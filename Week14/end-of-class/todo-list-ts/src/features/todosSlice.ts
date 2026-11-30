import {createSlice, createAsyncThunk} from '@reduxjs/toolkit'
import * as api from '../api'
import type {Todo} from '../types'
import type {RootState} from '../store'

// What this slice's branch of the store looks like. Four keys, and only
// one of them is the data.
interface TodosState {
  items: Todo[]
  isLoading: boolean
  isSaving: boolean
  error: string | null
}

// string | null is a union: this is either a message or nothing, and
// TypeScript will not let you forget the nothing.
const initialState: TodosState = {
  items: [],
  isLoading: true,
  isSaving: false,
  error: null,
}

/* ---------------------------------------------------------------
   The thunks.

   createAsyncThunk takes a type-prefix string and a function that
   returns a promise. It hands you back something you can dispatch,
   and it dispatches THREE actions on your behalf as the promise
   moves: pending, fulfilled, rejected.

   What you return from the function becomes action.payload on the
   fulfilled action. That is the whole contract.
   --------------------------------------------------------------- */

export const fetchTodos = createAsyncThunk('todos/fetchTodos', async () => {
  return await api.fetchTodos()
})

export const addTodo = createAsyncThunk('todos/addTodo', async (title: string) => {
  // the server sends back the whole todo, with its id
  return await api.createTodo(title)
})

export const removeTodo = createAsyncThunk('todos/removeTodo', async (id: number) => {
  await api.deleteTodo(id)
  // the server returns nothing useful, so we return the id ourselves.
  // The reducer needs to know WHICH one went.
  return id
})

export const editTodo = createAsyncThunk('todos/editTodo', async (todo: Todo) => {
  return await api.updateTodo(todo)
})

const todosSlice = createSlice({
  name: 'todos',

  initialState,

  // Empty. Look at it. Every reducer we wrote last class was really a
  // response to something a request did, and all of those have moved.
  reducers: {},

  // extraReducers is for actions this slice did not define: the three
  // each thunk dispatches. `builder` gives you addCase, which takes the
  // action and the reducer that answers it.
  extraReducers: (builder) => {
    builder
      .addCase(fetchTodos.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(fetchTodos.fulfilled, (state, action) => {
        state.items = action.payload
        state.isLoading = false
      })
      .addCase(fetchTodos.rejected, (state, action) => {
        state.isLoading = false
        // action.error is built for us from the thrown error
        state.error = 'Could not reach the server. Is `npm run server` running?'
        console.error(action.error.message)
      })

      .addCase(addTodo.pending, (state) => {
        state.isSaving = true
      })
      .addCase(addTodo.fulfilled, (state, action) => {
        state.items.push(action.payload)
        state.isSaving = false
      })
      .addCase(addTodo.rejected, (state) => {
        state.isSaving = false
        state.error = 'That did not save. Try again.'
      })

      .addCase(removeTodo.fulfilled, (state, action) => {
        const id = action.payload
        state.items = state.items.filter((todo) => todo.id !== id)
      })

      .addCase(editTodo.fulfilled, (state, action) => {
        const updated = action.payload
        const todo = state.items.find((item) => item.id === updated.id)

        if (todo) {
          todo.title = updated.title
        }
      })
  },
})

export const selectTodos = (state: RootState) => state.todos.items
export const selectIsLoading = (state: RootState) => state.todos.isLoading
export const selectIsSaving = (state: RootState) => state.todos.isSaving
export const selectError = (state: RootState) => state.todos.error
export const selectTodoCount = (state: RootState) => state.todos.items.length

export default todosSlice.reducer
