# Week 14: createAsyncThunk, and where async actually belongs

*Moving the server calls out of the components and into the slice · ~110 min of live coding*

> **Following along at home?** Work through the steps in order. Each step shows what changed, and the full file underneath it. If you get lost, the finished code is in `end-of-class/`.

Last class the todo list moved to Redux and everything worked. But look at where the server calls ended up: `App` talks to the server, `TodoCreate` talks to the server, `TodoItem` talks to it twice. Four `await` calls in three files, each one followed by a dispatch you have to remember to write, and only one of them handles a failure.

Drawing a form and knowing how to recover from a failed HTTP request are not the same job, and they should not be in the same file.

Today they move into the slice, where they belong, using `createAsyncThunk`. By the end, `reducers` will be **empty** and the app will do more than it does now.

**Two terminals again:** `npm run server` and `npm run dev`. Start from where you finished last class, or from `starter/todo-list-redux` if yours is in a state you do not trust.

Stuck? Read the error first, then [TROUBLESHOOTING.md](../TROUBLESHOOTING.md).

---

## Steps

1. [The first thunk, and App loses its try/catch](#step-1)
2. [Watch it happen, and write nothing](#step-2)
3. [addTodo, and a loading state we got for free](#step-3)
4. [removeTodo and editTodo, and what to return when there is nothing to return](#step-4)
5. [Delete the reducers](#step-5)
6. [rejected, on purpose](#step-6)
7. [In-class exercise: done, properly this time](#step-7)

---

<a id="step-1"></a>

## Step 1: The first thunk, and App loses its try/catch

`createAsyncThunk` takes two things: a string to name the actions it will dispatch, and a function that returns a promise. It hands back something you dispatch like any other action.

The contract is one sentence: **whatever your function returns becomes `action.payload` on the `fulfilled` action.**

Then `extraReducers`. `reducers` is for actions the slice defines itself. The thunk defined these three, so they are handled here instead. `builder.addCase` takes the action and the reducer that answers it, and you chain one per case.

Now look at `App`. The effect is one line. No `try`, no `catch`, no `api` import, and no decision about which action to dispatch. It says what it wants to happen.

Last class's reducers are still sitting there, unused. We will watch them go quiet one at a time.

**`src/features/todosSlice.js`**

What changed:

```diff
@@ -1,11 +1,24 @@
-import {createSlice} from '@reduxjs/toolkit'
+import {createSlice, createAsyncThunk} from '@reduxjs/toolkit'
+import * as api from '../api'
+
+/* ---------------------------------------------------------------
+   The thunks.
+
+   createAsyncThunk takes a type-prefix string and a function that
+   returns a promise. It hands you back something you can dispatch,
+   and it dispatches THREE actions on your behalf as the promise
+   moves: pending, fulfilled, rejected.
+
+   What you return from the function becomes action.payload on the
+   fulfilled action. That is the whole contract.
+   --------------------------------------------------------------- */
+
+export const fetchTodos = createAsyncThunk('todos/fetchTodos', async () => {
+  return await api.fetchTodos()
+})
 
 const todosSlice = createSlice({
   name: 'todos',
 
-  // Three things, and only one of them is the todos. isLoading and error
-  // describe the REQUEST, not the data. Keep an eye on them today: by the
-  // end of the hour we will be setting them by hand from three different
-  // components, and that is the problem next class solves.
   initialState: {
     items: [],
@@ -14,6 +27,7 @@
   },
 
+  // Last class's reducers, untouched for now. Watch them go quiet one
+  // by one as each thunk takes over, and we will delete them at the end.
   reducers: {
-    // the server answered. Replace the list with what it sent.
     todosLoaded(state, action) {
       state.items = action.payload
@@ -27,6 +41,4 @@
     },
 
-    // the payload is the todo the SERVER sent back, with its id already on
-    // it. We are not inventing ids on this side.
     todoAdded(state, action) {
       state.items.push(action.payload)
@@ -43,8 +55,29 @@
 
       if (todo) {
-        // Immer again. Change the one we found and leave the rest alone.
         todo.title = updated.title
       }
     },
+  },
+
+  // extraReducers is for actions this slice did not define: the three
+  // each thunk dispatches. `builder` gives you addCase, which takes the
+  // action and the reducer that answers it.
+  extraReducers: (builder) => {
+    builder
+      .addCase(fetchTodos.pending, (state) => {
+        state.isLoading = true
+        state.error = null
+      })
+      .addCase(fetchTodos.fulfilled, (state, action) => {
+        state.items = action.payload
+        state.isLoading = false
+      })
+      .addCase(fetchTodos.rejected, (state, action) => {
+        state.isLoading = false
+        // action.error is built for us from the thrown error
+        state.error = 'Could not reach the server. Is `npm run server` running?'
+        console.error(action.error.message)
+      })
+
   },
 })
```

<details>
<summary>Full file after this step</summary>

```js
import {createSlice, createAsyncThunk} from '@reduxjs/toolkit'
import * as api from '../api'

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

const todosSlice = createSlice({
  name: 'todos',

  initialState: {
    items: [],
    isLoading: true,
    error: null,
  },

  // Last class's reducers, untouched for now. Watch them go quiet one
  // by one as each thunk takes over, and we will delete them at the end.
  reducers: {
    todosLoaded(state, action) {
      state.items = action.payload
      state.isLoading = false
      state.error = null
    },

    loadingFailed(state, action) {
      state.error = action.payload
      state.isLoading = false
    },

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
        todo.title = updated.title
      }
    },
  },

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
```

</details>

**`src/App.jsx`**

What changed:

```diff
@@ -3,8 +3,6 @@
 import TodoCreate from './components/TodoCreate'
 import TodoList from './components/TodoList'
-import {fetchTodos} from './api'
 import {
-  todosLoaded,
-  loadingFailed,
+  fetchTodos,
   selectTodos,
   selectIsLoading,
@@ -20,19 +18,8 @@
   const count = useSelector(selectTodoCount)
 
-  // Look at what this effect has to do. It talks to the server, it decides
-  // which action to dispatch, and it handles the failure. None of that is
-  // rendering, and none of it belongs in a component.
+  // Compare this with last class. No try, no catch, no api import, and no
+  // decision about which action to dispatch. Say what you want to happen.
   useEffect(() => {
-    const load = async () => {
-      try {
-        const todos = await fetchTodos()
-        dispatch(todosLoaded(todos))
-      } catch (err) {
-        console.error(err)
-        dispatch(loadingFailed('Could not reach the server. Is `npm run server` running?'))
-      }
-    }
-
-    load()
+    dispatch(fetchTodos())
   }, [dispatch])
 
```

<details>
<summary>Full file after this step</summary>

```jsx
import {useEffect} from 'react'
import {useSelector, useDispatch} from 'react-redux'
import TodoCreate from './components/TodoCreate'
import TodoList from './components/TodoList'
import {
  fetchTodos,
  selectTodos,
  selectIsLoading,
  selectError,
  selectTodoCount,
} from './features/todosSlice'

const App = () => {
  const dispatch = useDispatch()
  const todos = useSelector(selectTodos)
  const isLoading = useSelector(selectIsLoading)
  const error = useSelector(selectError)
  const count = useSelector(selectTodoCount)

  // Compare this with last class. No try, no catch, no api import, and no
  // decision about which action to dispatch. Say what you want to happen.
  useEffect(() => {
    dispatch(fetchTodos())
  }, [dispatch])

  return (
    <div className="max-w-xl mx-auto p-8">
      <h1 className="text-3xl font-bold mb-6">Todo List</h1>
      <TodoCreate />

      {isLoading && <p className="text-gray-500">Loading your todos...</p>}

      {error && <p className="rounded bg-red-50 p-3 text-red-700">{error}</p>}

      {!isLoading && !error && todos.length === 0 ? (
        <p className="text-gray-500">Nothing yet. Add something above.</p>
      ) : (
        <TodoList />
      )}

      <p className="mt-6 text-sm text-gray-500">
        {count} {count === 1 ? 'thing' : 'things'} to do
      </p>
    </div>
  )
}

export default App
```

</details>

---

<a id="step-2"></a>

## Step 2: Watch it happen, and write nothing

Devtools open, hard refresh, and read the action list.

`todos/fetchTodos/pending` fires the moment you dispatch. Then, a few milliseconds later, `todos/fetchTodos/fulfilled`, carrying the array.

Click `pending` and look at the state next to it: `isLoading` is `true` and `items` is still empty. Click `fulfilled`: `isLoading` is `false` and the list is there. **That is the loading spinner, written down as data.**

You will see the pair twice in development. That is React's StrictMode running effects twice on purpose, to catch exactly the kind of bug where running something twice breaks it. It does not happen in a built app.

Nothing to type in this step. Just look.

---

<a id="step-3"></a>

## Step 3: addTodo, and a loading state we got for free

Same shape. The thunk takes the title, calls the server, and returns the todo that comes back.

Three more cases. `pending` sets `isSaving`, `fulfilled` pushes the todo and clears it, `rejected` clears it and sets an error.

`isSaving` is the thing to notice. We did not have to invent it, and more importantly we cannot forget to unset it, because the actions that would set it and clear it are already being dispatched whether we listen or not. Last class that would have been three lines in a component and a `finally` block.

In `TodoCreate`, `handleSubmit` is not `async` any more. One dispatch, and the button disables itself while it is in flight.

**`src/features/todosSlice.js`**

What changed:

```diff
@@ -18,4 +18,9 @@
 })
 
+export const addTodo = createAsyncThunk('todos/addTodo', async (title) => {
+  // the server sends back the whole todo, with its id
+  return await api.createTodo(title)
+})
+
 const todosSlice = createSlice({
   name: 'todos',
@@ -24,4 +29,5 @@
     items: [],
     isLoading: true,
+    isSaving: false,
     error: null,
   },
@@ -80,4 +86,16 @@
       })
 
+      .addCase(addTodo.pending, (state) => {
+        state.isSaving = true
+      })
+      .addCase(addTodo.fulfilled, (state, action) => {
+        state.items.push(action.payload)
+        state.isSaving = false
+      })
+      .addCase(addTodo.rejected, (state) => {
+        state.isSaving = false
+        state.error = 'That did not save. Try again.'
+      })
+
   },
 })
@@ -93,4 +111,5 @@
 export const selectTodos = (state) => state.todos.items
 export const selectIsLoading = (state) => state.todos.isLoading
+export const selectIsSaving = (state) => state.todos.isSaving
 export const selectError = (state) => state.todos.error
 export const selectTodoCount = (state) => state.todos.items.length
```

<details>
<summary>Full file after this step</summary>

```js
import {createSlice, createAsyncThunk} from '@reduxjs/toolkit'
import * as api from '../api'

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

export const addTodo = createAsyncThunk('todos/addTodo', async (title) => {
  // the server sends back the whole todo, with its id
  return await api.createTodo(title)
})

const todosSlice = createSlice({
  name: 'todos',

  initialState: {
    items: [],
    isLoading: true,
    isSaving: false,
    error: null,
  },

  // Last class's reducers, untouched for now. Watch them go quiet one
  // by one as each thunk takes over, and we will delete them at the end.
  reducers: {
    todosLoaded(state, action) {
      state.items = action.payload
      state.isLoading = false
      state.error = null
    },

    loadingFailed(state, action) {
      state.error = action.payload
      state.isLoading = false
    },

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
        todo.title = updated.title
      }
    },
  },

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
export const selectIsSaving = (state) => state.todos.isSaving
export const selectError = (state) => state.todos.error
export const selectTodoCount = (state) => state.todos.items.length

export default todosSlice.reducer
```

</details>

**`src/components/TodoCreate.jsx`**

What changed:

```diff
@@ -1,11 +1,9 @@
 import {useState} from 'react'
-import {useDispatch} from 'react-redux'
-import {createTodo} from '../api'
-import {todoAdded} from '../features/todosSlice'
+import {useSelector, useDispatch} from 'react-redux'
+import {addTodo, selectIsSaving} from '../features/todosSlice'
 
 const TodoCreate = () => {
   const dispatch = useDispatch()
-  // The input's text is still local state, and that is still right. Nobody
-  // else needs to know what you are halfway through typing.
+  const isSaving = useSelector(selectIsSaving)
   const [title, setTitle] = useState('')
 
@@ -14,12 +12,10 @@
   }
 
-  // Two steps, in order: talk to the server, THEN tell the store. The
-  // component is now doing both jobs.
-  const handleSubmit = async (event) => {
+  const handleSubmit = (event) => {
     event.preventDefault()
+    if (title.trim() === '') return
 
-    const newTodo = await createTodo(title)
-    dispatch(todoAdded(newTodo))
-
+    // Not async any more. One dispatch, and the slice deals with the rest.
+    dispatch(addTodo(title))
     setTitle('')
   }
@@ -34,5 +30,12 @@
         className="flex-1 border border-gray-300 rounded px-3 py-2"
       />
-      <button className="bg-blue-900 text-white px-5 py-2 rounded">Add</button>
+      {/* isSaving came free with the pending action. We did not have to
+          invent it, set it, or remember to unset it. */}
+      <button
+        disabled={isSaving}
+        className="bg-blue-900 text-white px-5 py-2 rounded disabled:opacity-50"
+      >
+        {isSaving ? 'Saving' : 'Add'}
+      </button>
     </form>
   )
```

<details>
<summary>Full file after this step</summary>

```jsx
import {useState} from 'react'
import {useSelector, useDispatch} from 'react-redux'
import {addTodo, selectIsSaving} from '../features/todosSlice'

const TodoCreate = () => {
  const dispatch = useDispatch()
  const isSaving = useSelector(selectIsSaving)
  const [title, setTitle] = useState('')

  const handleChange = (event) => {
    setTitle(event.target.value)
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (title.trim() === '') return

    // Not async any more. One dispatch, and the slice deals with the rest.
    dispatch(addTodo(title))
    setTitle('')
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2 mb-6">
      <input
        type="text"
        value={title}
        onChange={handleChange}
        placeholder="What needs doing?"
        className="flex-1 border border-gray-300 rounded px-3 py-2"
      />
      {/* isSaving came free with the pending action. We did not have to
          invent it, set it, or remember to unset it. */}
      <button
        disabled={isSaving}
        className="bg-blue-900 text-white px-5 py-2 rounded disabled:opacity-50"
      >
        {isSaving ? 'Saving' : 'Add'}
      </button>
    </form>
  )
}

export default TodoCreate
```

</details>

---

<a id="step-4"></a>

## Step 4: removeTodo and editTodo, and what to return when there is nothing to return

`removeTodo` has a wrinkle. The server replies to a DELETE with nothing useful, but the reducer has to know **which** todo went. So the thunk returns the id itself.

That is worth sitting with: the payload does not have to come from the server. It is whatever the reducer needs, and you decide what that is.

`editTodo` takes the whole updated todo as its one argument. **A thunk takes exactly one argument.** If it needs two things, they go in an object together.

Neither needs a `pending` case. Nothing on screen changes while a delete is in flight, so there is nothing to show. You handle the cases you have a use for, not all three every time.

`TodoItem` now imports two thunks and nothing else. No `await`, no `api`.

**`src/features/todosSlice.js`**

What changed:

```diff
@@ -21,4 +21,15 @@
   // the server sends back the whole todo, with its id
   return await api.createTodo(title)
+})
+
+export const removeTodo = createAsyncThunk('todos/removeTodo', async (id) => {
+  await api.deleteTodo(id)
+  // the server returns nothing useful, so we return the id ourselves.
+  // The reducer needs to know WHICH one went.
+  return id
+})
+
+export const editTodo = createAsyncThunk('todos/editTodo', async (todo) => {
+  return await api.updateTodo(todo)
 })
 
@@ -98,4 +109,17 @@
       })
 
+      .addCase(removeTodo.fulfilled, (state, action) => {
+        const id = action.payload
+        state.items = state.items.filter((todo) => todo.id !== id)
+      })
+
+      .addCase(editTodo.fulfilled, (state, action) => {
+        const updated = action.payload
+        const todo = state.items.find((item) => item.id === updated.id)
+
+        if (todo) {
+          todo.title = updated.title
+        }
+      })
   },
 })
```

<details>
<summary>Full file after this step</summary>

```js
import {createSlice, createAsyncThunk} from '@reduxjs/toolkit'
import * as api from '../api'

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

export const addTodo = createAsyncThunk('todos/addTodo', async (title) => {
  // the server sends back the whole todo, with its id
  return await api.createTodo(title)
})

export const removeTodo = createAsyncThunk('todos/removeTodo', async (id) => {
  await api.deleteTodo(id)
  // the server returns nothing useful, so we return the id ourselves.
  // The reducer needs to know WHICH one went.
  return id
})

export const editTodo = createAsyncThunk('todos/editTodo', async (todo) => {
  return await api.updateTodo(todo)
})

const todosSlice = createSlice({
  name: 'todos',

  initialState: {
    items: [],
    isLoading: true,
    isSaving: false,
    error: null,
  },

  // Last class's reducers, untouched for now. Watch them go quiet one
  // by one as each thunk takes over, and we will delete them at the end.
  reducers: {
    todosLoaded(state, action) {
      state.items = action.payload
      state.isLoading = false
      state.error = null
    },

    loadingFailed(state, action) {
      state.error = action.payload
      state.isLoading = false
    },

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
        todo.title = updated.title
      }
    },
  },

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

export const {
  todosLoaded,
  loadingFailed,
  todoAdded,
  todoRemoved,
  todoUpdated,
} = todosSlice.actions

export const selectTodos = (state) => state.todos.items
export const selectIsLoading = (state) => state.todos.isLoading
export const selectIsSaving = (state) => state.todos.isSaving
export const selectError = (state) => state.todos.error
export const selectTodoCount = (state) => state.todos.items.length

export default todosSlice.reducer
```

</details>

**`src/components/TodoItem.jsx`**

What changed:

```diff
@@ -2,17 +2,13 @@
 import {useDispatch} from 'react-redux'
 import TodoEdit from './TodoEdit'
-import {deleteTodo, updateTodo} from '../api'
-import {todoRemoved, todoUpdated} from '../features/todosSlice'
+import {removeTodo, editTodo} from '../features/todosSlice'
 
 const TodoItem = (props) => {
   const {todo} = props
   const dispatch = useDispatch()
-  // Local state, and still correct. Redux is for things other components
-  // need. Nobody else cares whether this row is being edited.
   const [showEdit, setShowEdit] = useState(false)
 
-  const handleDelete = async () => {
-    await deleteTodo(todo.id)
-    dispatch(todoRemoved(todo.id))
+  const handleDelete = () => {
+    dispatch(removeTodo(todo.id))
   }
 
@@ -21,7 +17,7 @@
   }
 
-  const handleSubmit = async (id, newTitle) => {
-    const updated = await updateTodo({...todo, title: newTitle})
-    dispatch(todoUpdated(updated))
+  const handleSubmit = (id, newTitle) => {
+    // one argument only. Everything the thunk needs goes in one value.
+    dispatch(editTodo({...todo, title: newTitle}))
     setShowEdit(false)
   }
```

<details>
<summary>Full file after this step</summary>

```jsx
import {useState} from 'react'
import {useDispatch} from 'react-redux'
import TodoEdit from './TodoEdit'
import {removeTodo, editTodo} from '../features/todosSlice'

const TodoItem = (props) => {
  const {todo} = props
  const dispatch = useDispatch()
  const [showEdit, setShowEdit] = useState(false)

  const handleDelete = () => {
    dispatch(removeTodo(todo.id))
  }

  const handleEditClick = () => {
    setShowEdit(!showEdit)
  }

  const handleSubmit = (id, newTitle) => {
    // one argument only. Everything the thunk needs goes in one value.
    dispatch(editTodo({...todo, title: newTitle}))
    setShowEdit(false)
  }

  if (showEdit) {
    return <TodoEdit todo={todo} onSubmit={handleSubmit} />
  }

  return (
    <div className="flex items-center justify-between border-b border-gray-200 py-3">
      <span>{todo.title}</span>
      <div className="flex gap-3 text-sm">
        <button onClick={handleEditClick} className="text-blue-700">
          edit
        </button>
        <button onClick={handleDelete} className="text-red-600">
          delete
        </button>
      </div>
    </div>
  )
}

export default TodoItem
```

</details>

---

<a id="step-5"></a>

## Step 5: Delete the reducers

Nothing dispatches `todosLoaded`, `loadingFailed`, `todoAdded`, `todoRemoved` or `todoUpdated` any more. Delete all five, and the export block that went with them.

`reducers` is now `{}`. Leave it on the screen for a moment.

Every reducer you wrote last class was really a response to something a request did: it started, it worked, it failed. Once something else is announcing those three things, there is nothing left for you to announce by hand.

Check the devtools one more time. Same app, same behaviour, and every action in the list now has a slash and a lifecycle word on the end of it.

**`src/features/todosSlice.js`**

What changed:

```diff
@@ -44,36 +44,7 @@
   },
 
-  // Last class's reducers, untouched for now. Watch them go quiet one
-  // by one as each thunk takes over, and we will delete them at the end.
-  reducers: {
-    todosLoaded(state, action) {
-      state.items = action.payload
-      state.isLoading = false
-      state.error = null
-    },
-
-    loadingFailed(state, action) {
-      state.error = action.payload
-      state.isLoading = false
-    },
-
-    todoAdded(state, action) {
-      state.items.push(action.payload)
-    },
-
-    todoRemoved(state, action) {
-      const id = action.payload
-      state.items = state.items.filter((todo) => todo.id !== id)
-    },
-
-    todoUpdated(state, action) {
-      const updated = action.payload
-      const todo = state.items.find((item) => item.id === updated.id)
-
-      if (todo) {
-        todo.title = updated.title
-      }
-    },
-  },
+  // Empty. Look at it. Every reducer we wrote last class was really a
+  // response to something a request did, and all of those have moved.
+  reducers: {},
 
   // extraReducers is for actions this slice did not define: the three
@@ -125,12 +96,4 @@
 })
 
-export const {
-  todosLoaded,
-  loadingFailed,
-  todoAdded,
-  todoRemoved,
-  todoUpdated,
-} = todosSlice.actions
-
 export const selectTodos = (state) => state.todos.items
 export const selectIsLoading = (state) => state.todos.isLoading
```

<details>
<summary>Full file after this step</summary>

```js
import {createSlice, createAsyncThunk} from '@reduxjs/toolkit'
import * as api from '../api'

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

export const addTodo = createAsyncThunk('todos/addTodo', async (title) => {
  // the server sends back the whole todo, with its id
  return await api.createTodo(title)
})

export const removeTodo = createAsyncThunk('todos/removeTodo', async (id) => {
  await api.deleteTodo(id)
  // the server returns nothing useful, so we return the id ourselves.
  // The reducer needs to know WHICH one went.
  return id
})

export const editTodo = createAsyncThunk('todos/editTodo', async (todo) => {
  return await api.updateTodo(todo)
})

const todosSlice = createSlice({
  name: 'todos',

  initialState: {
    items: [],
    isLoading: true,
    isSaving: false,
    error: null,
  },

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

export const selectTodos = (state) => state.todos.items
export const selectIsLoading = (state) => state.todos.isLoading
export const selectIsSaving = (state) => state.todos.isSaving
export const selectError = (state) => state.todos.error
export const selectTodoCount = (state) => state.todos.items.length

export default todosSlice.reducer
```

</details>

---

<a id="step-6"></a>

## Step 6: rejected, on purpose

Go to the terminal running `npm run server` and stop it. Then reload the page.

The error message appears. **There is no `catch` anywhere in your code.** The request failed, the promise rejected, `createAsyncThunk` dispatched `todos/fetchTodos/rejected`, and the case you wrote answered it.

Look at the action in the devtools and open `action.error`. Redux Toolkit built that for you out of the thrown error: the message, the name, the stack.

Now start the server again and type something into the box. `addTodo/rejected`, a different message, and the button comes back. The app degrades instead of freezing.

The piece we are not doing today: `action.error` gives you the error, but not a message you would want to show a user. Controlling that is `rejectWithValue`, and it is in the homework.

```bash
# in the server terminal: Ctrl-C, reload the page, then start it again
```

---

<a id="step-7"></a>

## Step 7: In-class exercise: done, properly this time

**Twenty minutes.** If you did the `done` checkbox for homework, this is the same feature built the way it should have been built.

- a `toggleTodo` thunk that sends the change to the server and returns the updated todo
- the case that puts it in the store
- a checkbox on each row, reading its state from the store
- the count at the bottom says how many are **left**

Then the part worth the time. **Make one row's checkbox disable itself while its own request is in flight**, without disabling every other row's.

`isSaving` is a single boolean for the whole slice, so it cannot answer this. Work out what shape of state can. There is more than one reasonable answer, and the question is worth more than the code.

If you get there: what happens if the same row is clicked twice quickly?

---

**Where we landed:** no component imports `api.js`, no component says `await`, and `reducers` is an empty object.

**What to take from today:**

- **A thunk is an action that takes time.** You dispatch it like any other action. What it returns becomes `action.payload` on `fulfilled`.
- **Three actions, free.** `pending`, `fulfilled`, `rejected`. You write the function, Redux Toolkit dispatches the three.
- **`extraReducers` is for actions the slice did not define.** The thunk defines them, so the slice answers them there rather than in `reducers`.
- **Return what the reducer needs.** `removeTodo` returns the id, because the server returns nothing and the reducer has to know which row went.
- **`isSaving` cost one line.** We did not invent it, set it, or remember to unset it. It was already being announced.
- **The error message appears without a `catch` anywhere in your code.** That is `rejected` doing its job.

**Four versions of this app, and here is the honest summary:** `useState` is right until two components need the same value. `useReducer` is right when the updates get complicated. Context is right when the value is read everywhere and changes rarely. Redux is right when you want the devtools, the async handled for you, and a written-down answer to where state lives. Most of your final projects want the first one.

**Homework:** see [HW.md](HW.md).
