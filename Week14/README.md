# Week 14: Async actions, and a first look at types

| | |
|---|---|
| **[Class A](ClassA.md)** | `createAsyncThunk`: the server calls move out of the components and into the slice, and `reducers` ends up empty. |
| **[Class B](ClassB.md)** | TypeScript, on one small component. The `Button` from Week 4, rebuilt with types. |
| **[Class C](ClassC.md)** | *Reference, not taught.* The whole todo list converted to TypeScript, Redux and thunks included. |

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

**This class is on Zoom.** I will be in Chicago, so the notes ask you to paste
something in the chat at three points. Please actually do it. I cannot see
your screens, and a quiet room and a stuck room look identical from here.

Open `Week04/end-of-class/comp-lib/src/components/Button.jsx` before class and
read the comment at the top of it. It says React no longer checks PropTypes,
so you either check props by hand or you use TypeScript, "which we get to
later". Thursday is later.

We rebuild that component from scratch, with types, and the block that counts
your colour props and shouts into the console gets deleted rather than
improved.

**Start from `starter/button-ts/`.** TypeScript is already configured, so none
of the class is spent on setup.

```bash
cp -R Week14/starter/button-ts ~/your-hw-repo/
cd button-ts
npm install
npm run dev
```

**Run `npm install` before you open the folder in your editor**, or at least
do not panic when you see the result of not having. Without `node_modules`
there is no React to find, so VS Code puts a red line under almost everything
and says things like `This JSX tag requires the module path
'react/jsx-runtime' to exist`. It is not your code and it is not broken. The
install clears all of it at once. If a few marks survive, run **TypeScript:
Restart TS Server** from the command palette.

**You have not used TypeScript before, and the lesson assumes that.** The
whole language surface for Thursday is four things: `interface`, a question
mark, the `|` symbol, and one colon in a function signature.

## Class C, which is reference material

[ClassC.md](ClassC.md) converts the entire todo list to TypeScript: the slice,
the thunks, `RootState`, typed hooks, every component. It is a complete
walkthrough and the finished code is in `end-of-class/todo-list-ts/`.

It was going to be Thursday's class. It is too much for a first hour of
TypeScript, especially over Zoom, so it is here to read rather than to sit
through. Everything in it is built from Thursday's four pieces plus two more.

## The two sentences this week is about

**Tuesday:** a thunk is an action that takes time, and it dispatches three of
its own as it goes.

**Thursday:** a better shape beats a better annotation.

## Files in this folder

- **`starter/todo-list-redux/`**: where Week 13 ended. Tuesday starts here.
- **`end-of-class/todo-list-redux/`**: Tuesday finished.
- **`starter/button-ts/`**: a configured TypeScript project with no component
  in it yet. Thursday starts here.
- **`end-of-class/button-ts/`**: Thursday finished.
- **`end-of-class/todo-list-ts/`**: the finished Class C conversion.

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
   is wrong and often what you meant instead.
2. Is the file `.tsx`? Anything with JSX in it has to be.
3. Did you put the `interface` above the component and the `: ButtonProps` on
   the parameter? Those are two separate things and both are needed.
4. Restart the editor's TypeScript server if it is showing an error you have
   already fixed. It happens, and it is not you.

Then read the error again, then [TROUBLESHOOTING.md](../TROUBLESHOOTING.md).
