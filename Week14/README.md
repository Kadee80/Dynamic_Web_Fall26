# Week 14: Async actions, and types

| | |
|---|---|
| **[Class A](ClassA.md)** | `createAsyncThunk`: the server calls move out of the components and into the slice, and `reducers` ends up empty. |
| **[Class B](ClassB.md)** | TypeScript, added to the app from Class A one file at a time. Nothing it does changes. |

## Tuesday: the thing we left standing

Last class the todo list moved to Redux and everything worked, but the server
calls ended up scattered across three components: four `await` calls, each one
followed by a dispatch you have to remember to write, and one `try/catch`
between them.

Drawing a form and knowing how to recover from a failed request are not the
same job. Tuesday moves the second one into the slice where it belongs.

Bring your Week 13 project. If it is in a state you do not trust,
`starter/todo-list-redux/` is exactly where Week 13 finished.

**If your slice file is called `todoSlice.js`** rather than `todosSlice.js`,
that is fine and nothing is wrong. The walkthrough uses the longer name, so
read your own filename wherever it appears.

## Thursday: TypeScript, and I am teaching remotely

**This class is on Zoom.** I will be in Chicago.

That changes one thing for you: the notes ask you to paste something in the
chat at five points, and I need you to actually do it. I cannot see your
screen, so a quiet room and a room where everybody is stuck look identical
from here.

We take Tuesday's finished app and add TypeScript to it, one file at a time.
**The app keeps working at every single step.** There is no point in the
afternoon where half of it is converted and nothing runs.

Start from where you finished Tuesday, or from `starter/todo-list-ts/`, which
is Tuesday's app with the first step already done.

**Three terminals is comfortable on Thursday:**

```bash
npm run server                 # json-server on 3001
npm run dev                    # vite
npx tsc --noEmit --watch       # every type error, in one place
```

## The two sentences this week is about

**Tuesday:** a thunk is an action that takes time, and it dispatches three of
its own as it goes.

**Thursday:** TypeScript checks your code against itself, and never against
the world.

## Files in this folder

- **`starter/todo-list-redux/`**: where Week 13 ended. Tuesday starts here.
- **`end-of-class/todo-list-redux/`**: Tuesday finished. No `await` in any
  component, and an empty `reducers` object.
- **`starter/todo-list-ts/`**: Tuesday's app with Thursday's step 1 done.
- **`end-of-class/todo-list-ts/`**: Thursday finished. Every file typed, and
  `npm run build` refuses to build if the types do not line up.

`node_modules` is never committed, so **`npm install` is required every time**
you copy or clone a project.

## Homework

[HW.md](HW.md)

## If you get stuck

**Tuesday, in this order:**

1. Is the thunk being **dispatched**, not just called? `dispatch(fetchTodos())`
   with both sets of brackets.
2. Is the case in **`extraReducers`**, not `reducers`? The thunk defined the
   action, so the slice did not.
3. Is your function **returning** something? No return means `undefined`
   arrives as the payload.
4. Is `npm run server` actually running?

**Thursday:**

1. **Read the error before you change anything.** TypeScript's errors say what
   is wrong, in order, and often what you meant instead.
2. Did you rename a file and forget the import that points at it?
3. Is `allowJs` still in `tsconfig.json`? Until step 10 it needs to be.
4. Restart the editor's TypeScript server if it is showing an error you have
   already fixed. It happens, and it is not you.

Then read the error again, then [TROUBLESHOOTING.md](../TROUBLESHOOTING.md).
