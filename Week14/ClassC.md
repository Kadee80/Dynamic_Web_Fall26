# Week 14: TypeScript, by converting something that already works

*Adding TypeScript to the app we finished on Tuesday · ~110 min of live coding*

> **Following along at home?** Work through the steps in order. Each step shows what changed, and the full file underneath it. If you get lost, the finished code is in `end-of-class/`.

On Tuesday the todo list got its last feature. Today it gets types, and **nothing about what it does changes at all.**

That is deliberate. TypeScript is not a new framework and it is not a different language. It is a program that reads the JavaScript you already write and tells you, before you run anything, that the thing you just typed cannot work. The browser never sees any of it.

We are converting the app one file at a time, and **it keeps working the whole way through.** There is never a moment where half of it is broken while you wait for the other half.

**Two terminals, plus a third if you like:** `npm run server`, `npm run dev`, and optionally `npx tsc --noEmit --watch` so you can see every error in one place.

**Today is remote**, so the notes ask you to paste things in the chat at a few points. Please actually do it. It is the only way I can tell whether the room is with me.

Start from where you finished Tuesday, or from `starter/todo-list-ts/` if yours is in a state you do not trust: it is Tuesday's app with step 1 already done.

---

## Steps

1. [Install TypeScript, and a config that lets both live together](#step-1)
2. [Rename one file, and meet the first error](#step-2)
3. [What a todo is](#step-3)
4. [RootState, and two lines that type the rest of the app](#step-4)
5. [The slice](#step-5)
6. [Typed hooks, written once](#step-6)
7. [Props, and some dead code TypeScript found](#step-7)
8. [Events, and the last two files](#step-8)
9. [Break it on purpose](#step-9)
10. [Turn off the training wheels, and build it](#step-10)
11. [Exercise: type the one we did not do](#step-11)

---

<a id="step-1"></a>

## Step 1: Install TypeScript, and a config that lets both live together

Three packages. `typescript` is the program. The two `@types` packages are the descriptions of React and the DOM, written by other people, because React itself is not written in TypeScript.

Then `tsconfig.json`, which is how you tell it what to do. Most of it you will never touch. Two lines matter today:

- **`"strict": true`** turns on the checks that make this worth doing. Starting strict and converting slowly is much easier than starting loose and tightening later.
- **`"allowJs": true`** lets TypeScript look at the `.jsx` files that have not moved across yet. It compiles them and does not check them, which is exactly what we want. **This is the line that means the app keeps working all the way through today.**

Nothing has changed yet. The app still runs, and the browser has no idea any of this happened.

**Checkpoint.** Run `npx tsc --noEmit` and paste what it says in the chat. The right answer is **nothing at all**: there are no TypeScript files yet, so there is nothing to complain about.

```bash
npm install -D typescript @types/react @types/react-dom
```

**`package.json`**

What changed:

```diff
@@ -1,4 +1,4 @@
 {
-  "name": "todo-list-redux",
+  "name": "todo-list-ts",
   "private": true,
   "version": "0.0.0",
@@ -6,6 +6,7 @@
   "scripts": {
     "dev": "vite",
-    "build": "vite build",
+    "build": "tsc --noEmit && vite build",
     "preview": "vite preview",
+    "typecheck": "tsc --noEmit",
     "server": "json-server -p 3001 --watch db.json"
   },
@@ -19,7 +20,10 @@
   "devDependencies": {
     "@tailwindcss/vite": "^4.1.0",
+    "@types/react": "^19.1.0",
+    "@types/react-dom": "^19.1.0",
     "@vitejs/plugin-react": "^4.3.4",
     "json-server": "^0.17.4",
     "tailwindcss": "^4.1.0",
+    "typescript": "^5.7.0",
     "vite": "^6.0.7"
   }
```

<details>
<summary>Full file after this step</summary>

```json
{
  "name": "todo-list-ts",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc --noEmit && vite build",
    "preview": "vite preview",
    "typecheck": "tsc --noEmit",
    "server": "json-server -p 3001 --watch db.json"
  },
  "dependencies": {
    "@reduxjs/toolkit": "^2.5.0",
    "axios": "^1.7.9",
    "react": "^19.1.1",
    "react-dom": "^19.1.1",
    "react-redux": "^9.2.0"
  },
  "devDependencies": {
    "@tailwindcss/vite": "^4.1.0",
    "@types/react": "^19.1.0",
    "@types/react-dom": "^19.1.0",
    "@vitejs/plugin-react": "^4.3.4",
    "json-server": "^0.17.4",
    "tailwindcss": "^4.1.0",
    "typescript": "^5.7.0",
    "vite": "^6.0.7"
  }
}
```

</details>

**`tsconfig.json`**  (new file)

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",

    // While we are mid-conversion, TypeScript has to be willing to look at
    // the .jsx files that have not moved across yet. It will compile them
    // and not typecheck them, which is exactly what we want today.
    "allowJs": true,

    "allowImportingTsExtensions": false,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "skipLibCheck": true,

    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src"]
}
```

---

<a id="step-2"></a>

## Step 2: Rename one file, and meet the first error

Rename `src/main.jsx` to `src/main.tsx`, and change the `<script>` tag in `index.html` to match, because that path is a real file path and nothing is going to fix it for you.

**Before you change anything else, look at what went red.**

```
Argument of type 'HTMLElement | null' is not assignable to
parameter of type 'Element | DocumentFragment'.
```

Read that carefully, because it is not a complaint about style. `document.getElementById('root')` **can return null**. There might be no element with that id. TypeScript has read the description of `getElementById` and noticed that you are handing a maybe-null to something that cannot take one.

It is right. It has never seen your HTML.

The fix is `!` on the end, and it is worth being precise about what that means. It does not check anything. It is you saying **I have looked at the HTML and it is there.** If you are wrong you get exactly the crash you would have got anyway, so you have lost nothing, but you should know you made a promise rather than a test.

**Checkpoint.** Paste the error you got, before you fix it, in the chat.

**Renamed:** `src/main.jsx` → `src/main.tsx`

**`index.html`**

What changed:

```diff
@@ -8,5 +8,5 @@
   <body>
     <div id="root"></div>
-    <script type="module" src="/src/main.jsx"></script>
+    <script type="module" src="/src/main.tsx"></script>
   </body>
 </html>
```

<details>
<summary>Full file after this step</summary>

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Todo List</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

</details>

**`src/main.tsx`**

What changed:

```diff
@@ -6,9 +6,12 @@
 import {store} from './store'
 
-const root = ReactDOM.createRoot(document.getElementById('root'))
+// getElementById can return null: there might be no element with that id.
+// TypeScript is right to worry, and the ! says "I have checked the HTML,
+// it is there." It is a promise, not a check, and if you are wrong you
+// get the same crash you would have had anyway.
+const root = ReactDOM.createRoot(document.getElementById('root')!)
+
 root.render(
   <React.StrictMode>
-    {/* Same shape as the context Provider it replaces, and it is doing the
-        same job. The difference is that we did not have to write it. */}
     <Provider store={store}>
       <App />
```

<details>
<summary>Full file after this step</summary>

```tsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import {Provider} from 'react-redux'
import './index.css'
import App from './App'
import {store} from './store'

// getElementById can return null: there might be no element with that id.
// TypeScript is right to worry, and the ! says "I have checked the HTML,
// it is there." It is a promise, not a check, and if you are wrong you
// get the same crash you would have had anyway.
const root = ReactDOM.createRoot(document.getElementById('root')!)

root.render(
  <React.StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </React.StrictMode>
)
```

</details>

---

<a id="step-3"></a>

## Step 3: What a todo is

A new file, `src/types.ts`, and it is four lines. An `interface` is a written-down description of the shape of some data. That is all it is.

Notice what we did **not** do: we did not design anything. A todo has an id and a title because that is what has been coming back from the server since Week 06. This file is a description of something that already existed.

Now rename `src/api.js` to `src/api.ts` and give each function a signature. `createTodo` takes a `string` and gives back a `Promise<Todo>`. `deleteTodo` gives back `Promise<void>`, which means it finishes and hands you nothing.

**And the important one.** `axios.get<Todo[]>` looks like it is checking the response. **It is not.** It is you telling axios what to expect, and axios believing you. The server could send back a list of cats and this would still compile and still run.

That is the honest limit of the whole topic: **TypeScript checks your code against itself. It never checks the world.** Everything past the edge of your project is a promise you are making.

**Renamed:** `src/api.js` → `src/api.ts`

**`src/types.ts`**  (new file)

```ts
// One place that says what a todo is. Everything else imports from here,
// so there is exactly one answer and the editor knows it everywhere.
export interface Todo {
  id: number
  title: string
}
```

**`src/api.ts`**

What changed:

```diff
@@ -1,27 +1,29 @@
 import axios from 'axios'
+import type {Todo} from './types'
 
-// everything in this file knows one thing: how to talk to our server.
-// No React in here at all.
+// Same four functions as always. The only new thing is that each one now
+// says what it takes and what it gives back.
 const BASE = 'http://localhost:3001'
 
-export const fetchTodos = async () => {
-  const response = await axios.get(`${BASE}/todos`)
+export const fetchTodos = async (): Promise<Todo[]> => {
+  // axios.get<Todo[]> tells axios what to expect. It does NOT check: the
+  // server could send anything and this would still compile. It is a
+  // promise you are making to yourself about data you do not control.
+  const response = await axios.get<Todo[]>(`${BASE}/todos`)
   return response.data
 }
 
-export const createTodo = async (title) => {
-  // we send the title. The server sends back the whole todo, WITH an id.
-  const response = await axios.post(`${BASE}/todos`, {title})
+export const createTodo = async (title: string): Promise<Todo> => {
+  const response = await axios.post<Todo>(`${BASE}/todos`, {title})
   return response.data
 }
 
-export const deleteTodo = async (id) => {
+// Promise<void>: it finishes, and it gives you nothing.
+export const deleteTodo = async (id: number): Promise<void> => {
   await axios.delete(`${BASE}/todos/${id}`)
 }
 
-export const updateTodo = async (todo) => {
-  // PUT REPLACES the record. Send the whole todo, not just the bit that
-  // changed, or everything else on it is gone.
-  const response = await axios.put(`${BASE}/todos/${todo.id}`, todo)
+export const updateTodo = async (todo: Todo): Promise<Todo> => {
+  const response = await axios.put<Todo>(`${BASE}/todos/${todo.id}`, todo)
   return response.data
 }
```

<details>
<summary>Full file after this step</summary>

```ts
import axios from 'axios'
import type {Todo} from './types'

// Same four functions as always. The only new thing is that each one now
// says what it takes and what it gives back.
const BASE = 'http://localhost:3001'

export const fetchTodos = async (): Promise<Todo[]> => {
  // axios.get<Todo[]> tells axios what to expect. It does NOT check: the
  // server could send anything and this would still compile. It is a
  // promise you are making to yourself about data you do not control.
  const response = await axios.get<Todo[]>(`${BASE}/todos`)
  return response.data
}

export const createTodo = async (title: string): Promise<Todo> => {
  const response = await axios.post<Todo>(`${BASE}/todos`, {title})
  return response.data
}

// Promise<void>: it finishes, and it gives you nothing.
export const deleteTodo = async (id: number): Promise<void> => {
  await axios.delete(`${BASE}/todos/${id}`)
}

export const updateTodo = async (todo: Todo): Promise<Todo> => {
  const response = await axios.put<Todo>(`${BASE}/todos/${todo.id}`, todo)
  return response.data
}
```

</details>

---

<a id="step-4"></a>

## Step 4: RootState, and two lines that type the rest of the app

Rename `src/store.js` to `src/store.ts`. The store itself does not change. Two lines go on the end:

```ts
export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
```

**Stop and look at what is not happening here.** We are not writing out the shape of the state. We are asking TypeScript what `store.getState` already returns, and it works that out from the reducers above.

`typeof store.getState` means the type of that function. `ReturnType<...>` means whatever that function gives back. So `RootState` **is** the shape of your store, derived, not copied.

Which means: add a slice next month and `RootState` grows by itself. There is no second description to keep in step, and so there is nothing to drift.

This is the same instinct as every selector lesson this semester. **If you can work it out from what you already have, do not write it down twice.**

**Renamed:** `src/store.js` → `src/store.ts`

**`src/store.ts`**

What changed:

```diff
@@ -2,6 +2,4 @@
 import todosReducer from './features/todosSlice'
 
-// One slice this time. The print shop had three, and the shape of the file
-// does not change.
 export const store = configureStore({
   reducer: {
@@ -10,2 +8,11 @@
 })
 
+// The two lines that make the rest of the app typed.
+//
+// We do NOT write out the shape of the state by hand. ReturnType<typeof
+// store.getState> asks TypeScript what getState already gives back, and it
+// works that out from the reducers above. Add a slice tomorrow and RootState
+// grows on its own.
+export type RootState = ReturnType<typeof store.getState>
+export type AppDispatch = typeof store.dispatch
+
```

<details>
<summary>Full file after this step</summary>

```ts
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
```

</details>

---

<a id="step-5"></a>

## Step 5: The slice

Rename `src/features/todosSlice.js` to `.ts`. Four changes, and they are all description rather than logic.

**One: the state shape.** `interface TodosState` says what this slice's branch of the store looks like, and `const initialState: TodosState` is checked against it. Note `error: string | null`, a union: this is either a message or nothing. Later on, TypeScript will not let you use it as a string without dealing with the nothing.

**Two: what each thunk takes.** `async (title: string)`, `async (id: number)`, `async (todo: Todo)`. That one word each is what makes `dispatch(removeTodo(someString))` an error in step 9.

**Three: the selectors take `RootState`.** That is the type from step 4 doing its job, and it is why `state.todos.items` is now checked.

**Four: nothing in `extraReducers` needs a type at all.** `action.payload` on `fetchTodos.fulfilled` is already known to be `Todo[]`, because `createAsyncThunk` worked it out from what the function returns. Hover one and look.

**The one you will meet and we do not have today.** Our `reducers` is empty, because the thunks took it over on Tuesday. If you write an ordinary reducer, this is how you type its action:

```ts
import {createSlice, type PayloadAction} from '@reduxjs/toolkit'

reducers: {
  todoAdded(state, action: PayloadAction<Todo>) {
    state.items.push(action.payload)
  },
},
```

You type the action, and the state is already known. Your Week 13 slice is full of reducers that would take this: open it and type one, it takes a minute.

**Checkpoint.** `npx tsc --noEmit`, and paste the number of errors in the chat. It should be **zero**, because the files that are still `.jsx` are not being checked yet.

**Renamed:** `src/features/todosSlice.js` → `src/features/todosSlice.ts`

**`src/features/todosSlice.ts`**

What changed:

```diff
@@ -1,4 +1,24 @@
 import {createSlice, createAsyncThunk} from '@reduxjs/toolkit'
 import * as api from '../api'
+import type {Todo} from '../types'
+import type {RootState} from '../store'
+
+// What this slice's branch of the store looks like. Four keys, and only
+// one of them is the data.
+interface TodosState {
+  items: Todo[]
+  isLoading: boolean
+  isSaving: boolean
+  error: string | null
+}
+
+// string | null is a union: this is either a message or nothing, and
+// TypeScript will not let you forget the nothing.
+const initialState: TodosState = {
+  items: [],
+  isLoading: true,
+  isSaving: false,
+  error: null,
+}
 
 /* ---------------------------------------------------------------
@@ -18,10 +38,10 @@
 })
 
-export const addTodo = createAsyncThunk('todos/addTodo', async (title) => {
+export const addTodo = createAsyncThunk('todos/addTodo', async (title: string) => {
   // the server sends back the whole todo, with its id
   return await api.createTodo(title)
 })
 
-export const removeTodo = createAsyncThunk('todos/removeTodo', async (id) => {
+export const removeTodo = createAsyncThunk('todos/removeTodo', async (id: number) => {
   await api.deleteTodo(id)
   // the server returns nothing useful, so we return the id ourselves.
@@ -30,5 +50,5 @@
 })
 
-export const editTodo = createAsyncThunk('todos/editTodo', async (todo) => {
+export const editTodo = createAsyncThunk('todos/editTodo', async (todo: Todo) => {
   return await api.updateTodo(todo)
 })
@@ -37,10 +57,5 @@
   name: 'todos',
 
-  initialState: {
-    items: [],
-    isLoading: true,
-    isSaving: false,
-    error: null,
-  },
+  initialState,
 
   // Empty. Look at it. Every reducer we wrote last class was really a
@@ -96,9 +111,9 @@
 })
 
-export const selectTodos = (state) => state.todos.items
-export const selectIsLoading = (state) => state.todos.isLoading
-export const selectIsSaving = (state) => state.todos.isSaving
-export const selectError = (state) => state.todos.error
-export const selectTodoCount = (state) => state.todos.items.length
+export const selectTodos = (state: RootState) => state.todos.items
+export const selectIsLoading = (state: RootState) => state.todos.isLoading
+export const selectIsSaving = (state: RootState) => state.todos.isSaving
+export const selectError = (state: RootState) => state.todos.error
+export const selectTodoCount = (state: RootState) => state.todos.items.length
 
 export default todosSlice.reducer
```

<details>
<summary>Full file after this step</summary>

```ts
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
```

</details>

---

<a id="step-6"></a>

## Step 6: Typed hooks, written once

A new file, `src/hooks.ts`, and it is two lines of real code.

`useSelector` on its own does not know what your store looks like, so `state.todos.itms` would sail straight past it. `useSelector.withTypes<RootState>()` hands back the same hook with your store's shape baked in.

`useDispatch.withTypes<AppDispatch>()` does the matching job for dispatch, and the reason you want it is thunks: a plain `dispatch` does not believe you are allowed to dispatch a function.

From here on, **components import these two instead of the ones from `react-redux`.** Write it once, import it everywhere. It is the same move as putting selectors in the slice file.

Nothing uses them yet. That is the next two steps.

**`src/hooks.ts`**  (new file)

```ts
import {useDispatch, useSelector} from 'react-redux'
import type {RootState, AppDispatch} from './store'

// Write these once, import them everywhere instead of the plain hooks.
// useAppSelector knows the whole shape of the store, so state.todos.itms
// is an error in the editor rather than undefined in the browser.
// useAppDispatch knows that thunks are dispatchable.
export const useAppDispatch = useDispatch.withTypes<AppDispatch>()
export const useAppSelector = useSelector.withTypes<RootState>()
```

---

<a id="step-7"></a>

## Step 7: Props, and some dead code TypeScript found

Rename the three list components. `TodoList` is two lines and is just swapping to the typed hook. The other two are the interesting part.

**`TodoEdit` is the clearest thing TypeScript does for a React app:**

```ts
interface TodoEditProps {
  todo: Todo
  onSubmit: (newTitle: string) => void
}
```

Read the second line out loud. `onSubmit` is not 'a function'. It is a function that takes a string and returns nothing. Any comment you could write about this component is now unnecessary, and unlike a comment it cannot go stale.

**And then this, which actually happened.** With `strict` on, converting `TodoItem` produced:

```
error TS6133: 'id' is declared but its value is never read.
```

Look at the old handler. It took `(id, newTitle)` and never touched `id`, because the whole `todo` is already sitting right there in the component. It has been pointless since Week 06 and nobody noticed, including me.

So the fix is not to silence it. The fix is to delete the argument, which means `TodoEdit`'s `onSubmit` loses one too. **The app got smaller because a type checker read it.**

**Renamed:** `src/components/TodoEdit.jsx` → `src/components/TodoEdit.tsx`

**Renamed:** `src/components/TodoItem.jsx` → `src/components/TodoItem.tsx`

**Renamed:** `src/components/TodoList.jsx` → `src/components/TodoList.tsx`

**`src/components/TodoEdit.tsx`**

What changed:

```diff
@@ -1,17 +1,27 @@
 import {useState} from 'react'
+import type {Todo} from '../types'
 
-const TodoEdit = (props) => {
+// Unchanged. It never knew where the data came from, so it does not care
+// that the answer is different now. That is what props are for.
+// The clearest thing TypeScript does for a React app: write down what a
+// component needs. onSubmit is not just 'a function', it is a function
+// that takes a string and returns nothing, and calling it with the wrong
+// arguments is an error here rather than a bug in production.
+interface TodoEditProps {
+  todo: Todo
+  onSubmit: (newTitle: string) => void
+}
+
+const TodoEdit = (props: TodoEditProps) => {
   const {todo, onSubmit} = props
-  // start the input at the todo's CURRENT title, so editing means changing
-  // what is there rather than retyping it
   const [title, setTitle] = useState(todo.title)
 
-  const handleChange = (event) => {
+  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
     setTitle(event.target.value)
   }
 
-  const handleSubmit = (event) => {
+  const handleSubmit = (event: React.FormEvent) => {
     event.preventDefault()
-    onSubmit(todo.id, title)
+    onSubmit(title)
   }
 
```

<details>
<summary>Full file after this step</summary>

```tsx
import {useState} from 'react'
import type {Todo} from '../types'

// Unchanged. It never knew where the data came from, so it does not care
// that the answer is different now. That is what props are for.
// The clearest thing TypeScript does for a React app: write down what a
// component needs. onSubmit is not just 'a function', it is a function
// that takes a string and returns nothing, and calling it with the wrong
// arguments is an error here rather than a bug in production.
interface TodoEditProps {
  todo: Todo
  onSubmit: (newTitle: string) => void
}

const TodoEdit = (props: TodoEditProps) => {
  const {todo, onSubmit} = props
  const [title, setTitle] = useState(todo.title)

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setTitle(event.target.value)
  }

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    onSubmit(title)
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2 py-3">
      <input
        type="text"
        value={title}
        onChange={handleChange}
        className="flex-1 border border-gray-300 rounded px-3 py-2"
      />
      <button className="bg-blue-900 text-white px-4 py-2 rounded text-sm">
        Save
      </button>
    </form>
  )
}

export default TodoEdit
```

</details>

**`src/components/TodoItem.tsx`**

What changed:

```diff
@@ -1,10 +1,15 @@
 import {useState} from 'react'
-import {useDispatch} from 'react-redux'
+import {useAppDispatch} from '../hooks'
 import TodoEdit from './TodoEdit'
+import type {Todo} from '../types'
 import {removeTodo, editTodo} from '../features/todosSlice'
 
-const TodoItem = (props) => {
+interface TodoItemProps {
+  todo: Todo
+}
+
+const TodoItem = (props: TodoItemProps) => {
   const {todo} = props
-  const dispatch = useDispatch()
+  const dispatch = useAppDispatch()
   const [showEdit, setShowEdit] = useState(false)
 
@@ -17,6 +22,8 @@
   }
 
-  const handleSubmit = (id, newTitle) => {
-    // one argument only. Everything the thunk needs goes in one value.
+  // This used to take (id, newTitle) and never use the id, because the
+  // whole todo is already right here. TypeScript pointed that out, so the
+  // row below is one argument shorter than it was this morning.
+  const handleSubmit = (newTitle: string) => {
     dispatch(editTodo({...todo, title: newTitle}))
     setShowEdit(false)
```

<details>
<summary>Full file after this step</summary>

```tsx
import {useState} from 'react'
import {useAppDispatch} from '../hooks'
import TodoEdit from './TodoEdit'
import type {Todo} from '../types'
import {removeTodo, editTodo} from '../features/todosSlice'

interface TodoItemProps {
  todo: Todo
}

const TodoItem = (props: TodoItemProps) => {
  const {todo} = props
  const dispatch = useAppDispatch()
  const [showEdit, setShowEdit] = useState(false)

  const handleDelete = () => {
    dispatch(removeTodo(todo.id))
  }

  const handleEditClick = () => {
    setShowEdit(!showEdit)
  }

  // This used to take (id, newTitle) and never use the id, because the
  // whole todo is already right here. TypeScript pointed that out, so the
  // row below is one argument shorter than it was this morning.
  const handleSubmit = (newTitle: string) => {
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

**`src/components/TodoList.tsx`**

What changed:

```diff
@@ -1,3 +1,3 @@
-import {useSelector} from 'react-redux'
+import {useAppSelector} from '../hooks'
 import TodoItem from './TodoItem'
 import {selectTodos} from '../features/todosSlice'
@@ -6,5 +6,5 @@
   // Still no props. useSelector replaces useTodosContext and the component
   // is otherwise untouched.
-  const todos = useSelector(selectTodos)
+  const todos = useAppSelector(selectTodos)
 
   const renderedTodos = todos.map((todo) => {
```

<details>
<summary>Full file after this step</summary>

```tsx
import {useAppSelector} from '../hooks'
import TodoItem from './TodoItem'
import {selectTodos} from '../features/todosSlice'

const TodoList = () => {
  // Still no props. useSelector replaces useTodosContext and the component
  // is otherwise untouched.
  const todos = useAppSelector(selectTodos)

  const renderedTodos = todos.map((todo) => {
    return <TodoItem key={todo.id} todo={todo} />
  })

  return <div>{renderedTodos}</div>
}

export default TodoList
```

</details>

---

<a id="step-8"></a>

## Step 8: Events, and the last two files

`TodoCreate` and `App`, and then every file in `src/` is TypeScript.

The new thing is event handlers:

```ts
const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
const handleSubmit = (event: React.FormEvent) => {
```

That first one looks like a lot of typing for one parameter, and it is, but look at what it buys. The event is not any old object, it is a change event **from an input element**, which is why `event.target.value` is known to be a string. Put `HTMLFormElement` in there instead and `event.target.value` stops existing, because forms do not have one.

You will look these up every time for about a month and then stop needing to.

**`useState` needs nothing.** `useState('')` already knows it is a string, from the empty string you gave it. Inference does most of the work in a React app, which is why typed React has far fewer annotations in it than people expect.

**Checkpoint.** `npx tsc --noEmit`. Paste either the word `clean` or your first error.

**Renamed:** `src/components/TodoCreate.jsx` → `src/components/TodoCreate.tsx`

**Renamed:** `src/App.jsx` → `src/App.tsx`

**`src/components/TodoCreate.tsx`**

What changed:

```diff
@@ -1,16 +1,20 @@
 import {useState} from 'react'
-import {useSelector, useDispatch} from 'react-redux'
+import {useAppSelector, useAppDispatch} from '../hooks'
 import {addTodo, selectIsSaving} from '../features/todosSlice'
 
 const TodoCreate = () => {
-  const dispatch = useDispatch()
-  const isSaving = useSelector(selectIsSaving)
+  const dispatch = useAppDispatch()
+  const isSaving = useAppSelector(selectIsSaving)
+  // useState works out that this is a string from the '' you gave it.
+  // You almost never have to tell it.
   const [title, setTitle] = useState('')
 
-  const handleChange = (event) => {
+  // The event is not any old object. It is a change event from an input
+  // element, and saying so is what makes event.target.value safe.
+  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
     setTitle(event.target.value)
   }
 
-  const handleSubmit = (event) => {
+  const handleSubmit = (event: React.FormEvent) => {
     event.preventDefault()
     if (title.trim() === '') return
```

<details>
<summary>Full file after this step</summary>

```tsx
import {useState} from 'react'
import {useAppSelector, useAppDispatch} from '../hooks'
import {addTodo, selectIsSaving} from '../features/todosSlice'

const TodoCreate = () => {
  const dispatch = useAppDispatch()
  const isSaving = useAppSelector(selectIsSaving)
  // useState works out that this is a string from the '' you gave it.
  // You almost never have to tell it.
  const [title, setTitle] = useState('')

  // The event is not any old object. It is a change event from an input
  // element, and saying so is what makes event.target.value safe.
  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setTitle(event.target.value)
  }

  const handleSubmit = (event: React.FormEvent) => {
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

**`src/App.tsx`**

What changed:

```diff
@@ -1,4 +1,4 @@
 import {useEffect} from 'react'
-import {useSelector, useDispatch} from 'react-redux'
+import {useAppSelector, useAppDispatch} from './hooks'
 import TodoCreate from './components/TodoCreate'
 import TodoList from './components/TodoList'
@@ -12,9 +12,9 @@
 
 const App = () => {
-  const dispatch = useDispatch()
-  const todos = useSelector(selectTodos)
-  const isLoading = useSelector(selectIsLoading)
-  const error = useSelector(selectError)
-  const count = useSelector(selectTodoCount)
+  const dispatch = useAppDispatch()
+  const todos = useAppSelector(selectTodos)
+  const isLoading = useAppSelector(selectIsLoading)
+  const error = useAppSelector(selectError)
+  const count = useAppSelector(selectTodoCount)
 
   // Compare this with last class. No try, no catch, no api import, and no
```

<details>
<summary>Full file after this step</summary>

```tsx
import {useEffect} from 'react'
import {useAppSelector, useAppDispatch} from './hooks'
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
  const dispatch = useAppDispatch()
  const todos = useAppSelector(selectTodos)
  const isLoading = useAppSelector(selectIsLoading)
  const error = useAppSelector(selectError)
  const count = useAppSelector(selectTodoCount)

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

<a id="step-9"></a>

## Step 9: Break it on purpose

Nothing to save in this step. Make each of these changes, look at the editor, then undo it.

**1. A typo in a selector.** Change `state.todos.items` to `state.todos.itms`:

```
Property 'itms' does not exist on type 'TodosState'.
Did you mean 'items'?
```

Before today this was `undefined`, and `undefined` is not an error. It is an empty list, a page that renders nothing, and twenty minutes of your evening.

**2. The wrong type into a thunk.** `dispatch(removeTodo(todo.title))`:

```
Argument of type 'string' is not assignable to parameter of
type 'number'.
```

**3. A typo on a payload.** `updated.titel` in the `editTodo` case:

```
Property 'titel' does not exist on type 'Todo'.
Did you mean 'title'?
```

**4. A forgotten prop.** Delete `todo={todo}` from the `<TodoItem />` in `TodoList`:

```
Property 'todo' is missing in type '{ key: number; }' but
required in type 'TodoItemProps'.
```

Four bugs. The browser never ran. **Every one of those is a bug you have personally shipped this semester.**

**Now the other side of it.** Put `: any` on one of those and watch every error vanish. `any` means stop checking, and it is contagious: whatever touches it stops being checked too. It is there for escaping a corner, and every one you write is a hole in the thing you just spent two hours building.

---

<a id="step-10"></a>

## Step 10: Turn off the training wheels, and build it

One line out of `tsconfig.json`: **delete `allowJs`.**

TypeScript will now refuse to look at a `.jsx` file at all. If anything is still JavaScript, you find out immediately rather than in March.

Then:

```
npm run build
```

Look at the script: `tsc --noEmit && vite build`. The `&&` is the point. **If the types do not line up, nothing gets built.** A broken deploy becomes a failed build, which is the cheapest place a mistake can possibly happen.

Put a deliberate error back in and run it again. No `dist/`. That is the whole promise of the topic in one command.

**Checkpoint.** Paste the last line of your successful build in the chat.

And one last honest note. Everything you did today describes **your** code. `axios.get<Todo[]>` still describes a server that has never heard of you, and if that API changes tomorrow nothing here will say a word. Checking data from outside is a real topic with real tools, and it is not this one.

```bash
npm run build
```

**`tsconfig.json`**

What changed:

```diff
@@ -6,9 +6,4 @@
     "moduleResolution": "bundler",
     "jsx": "react-jsx",
-
-    // While we are mid-conversion, TypeScript has to be willing to look at
-    // the .jsx files that have not moved across yet. It will compile them
-    // and not typecheck them, which is exactly what we want today.
-    "allowJs": true,
 
     "allowImportingTsExtensions": false,
```

<details>
<summary>Full file after this step</summary>

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",

    "allowImportingTsExtensions": false,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "skipLibCheck": true,

    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src"]
}
```

</details>

---

<a id="step-11"></a>

## Step 11: Exercise: type the one we did not do

**Twenty minutes, and it is also the homework** if the time has gone.

The `done` checkbox from Tuesday, with types:

- add `done: boolean` to the `Todo` interface, and watch what turns red. **Read each error before you fix it.** They are showing you every place in the app that builds a todo.
- a `toggleTodo` thunk, typed, and the case that handles it
- the checkbox, and a count of what is left

Then the part worth the time, and it is a design question rather than a syntax one:

- **one row's checkbox disables itself while its own request is in flight, and nobody else's does.** `isSaving: boolean` cannot express that. Change the type so that it can, and write one sentence saying why you chose that shape.

Adding a key to an interface and letting the compiler walk you round the project is the single most useful thing TypeScript does day to day. Today is a small version of it. On a real codebase it is the difference between a change you can make and a change you are afraid of.

---

**Where we landed:** the same todo list, every file typed, `npm run build` refusing to produce anything if the types do not line up.

**What to take from today:**

- **Types describe data you already have.** `interface Todo` is a written-down version of what was already coming back from the server. You did not design anything new.
- **Write the type once.** `Todo` is in one file. `RootState` is worked out from the store rather than typed out by hand, so it can never drift from the real thing.
- **Props are the clearest win.** `onSubmit: (newTitle: string) => void` says more about a component than any comment.
- **`any` turns it all off.** Anywhere you write it, you are back where you started, quietly.
- **It checks your code, not the world.** `axios.get<Todo[]>` is a promise you made about a server that has never heard of you. If the API changes, TypeScript will not notice.

**Honest summary:** on a project this size, types cost you an hour and save you a handful of typos. On a project with four people and a year of history, they are the difference between changing something and being afraid to. Most of your final projects do not need this. The job you take in eighteen months almost certainly will.

**Homework:** see [HW.md](HW.md).
