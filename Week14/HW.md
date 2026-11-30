# Homework, Week 14

Two halves, one for each class. **Due before class on Tuesday 8 December.**

---

# From Tuesday: thunks

## 1. Finish the exercise

If the `done` checkbox did not get finished in class:

- [ ] A `toggleTodo` thunk that sends the change and returns the updated todo.
- [ ] The `fulfilled` case that puts it in the store.
- [ ] The count says how many are **left**, from a selector.

Then the part that is actually the assignment:

- [ ] **One row's checkbox disables itself while its own request is in
      flight, and nobody else's does.**

`isSaving` is one boolean for the whole slice, so it cannot answer this. Work
out what shape of state can. There is more than one reasonable answer.

- [ ] In a comment, say **which shape you picked and what the other option
      was.** Two or three sentences.

## 2. One thing you have not been shown: `rejectWithValue`

`action.error` gives you the thrown error. It does not give you anything you
would want to put in front of a user, and it cannot give you anything the
server said in its response body.

- [ ] Read the `createAsyncThunk` docs on **`rejectWithValue`**.
- [ ] Use it in one of your thunks so the `rejected` case gets a message you
      chose rather than a stack trace.
- [ ] In a comment: **what does the second argument to a thunk's function
      give you**, and name one other thing on it besides `rejectWithValue`.

It is about six lines. The reading is the assignment.

## 3. Break it on purpose, three ways

Describe what happens in each case, in a comment. Try them, do not guess.

- [ ] Stop `npm run server`, then add a todo.
- [ ] Start the server again, then delete a todo that is **not** in `db.json`
      any more (delete it by hand from the file first).
- [ ] Return nothing at all from `removeTodo`'s function, then delete a row.

The third one is the most instructive. Say why.

---

# From Thursday: types

Do this on your converted project, not on a fresh copy.

## 4. Add a key and follow the errors

This is the single most useful thing TypeScript does day to day, and it is
worth doing deliberately once.

- [ ] Add `done: boolean` to the `Todo` interface in `src/types.ts`.
- [ ] **Before fixing anything, run `npx tsc --noEmit` and write the list of
      files it names into a comment.** That list is every place in your app
      that builds or changes a todo. You did not have to go looking for it.
- [ ] Then fix them, and finish the typed version of the `done` feature.

## 5. The one that needs a better type

- [ ] Make the per-row in-flight state from question 1 actually typed.
      `isSaving: boolean` cannot express "this row, not the others". Change
      the `TodosState` interface so that it can.
- [ ] One sentence on why you chose that shape over the alternative.

If you did question 1 already, this is mostly writing down what you built.
If the type is hard to write, that is usually a sign the shape is wrong.

## 6. Two short questions

In a comment at the top of `todosSlice.ts`:

- [ ] **What does `any` do, and why is one `any` worse than it looks?**
- [ ] **Your app fetches from `localhost:3001`. Tomorrow I change the server
      so `title` comes back as a number. Does TypeScript catch it? Why not,
      and where exactly does the promise get made?**

The second one is the most important thing from Thursday. Two or three
sentences.

## 7. Check it the way I will

- [ ] `npm run build` succeeds.
- [ ] Delete `allowJs` from `tsconfig.json` if it is still there, and it still
      succeeds.
- [ ] Search your project for `any`. For each one, either remove it or write
      one line saying why it has to stay.
- [ ] Is there a `.jsx` file left in `src/`? There should not be.

## Looking ahead

**Tuesday 8 December is the last teaching class.** Dec 10 is final
presentations.

That is the todo list finished, after four rewrites and one conversion. The
most useful thing you now own is being able to say where a piece of state
belongs without guessing, and the second most useful is being able to read an
error instead of being frightened of it.

## Submitting

```bash
git add .
git commit -m "week 14 homework"
git push
```
