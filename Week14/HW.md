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

## 3. Break it on purpose, three ways

Describe what happens in each case, in a comment. Try them, do not guess.

- [ ] Stop `npm run server`, then add a todo.
- [ ] Start the server again, then delete a todo that is **not** in `db.json`
      any more (delete it by hand from the file first).
- [ ] Return nothing at all from `removeTodo`'s function, then delete a row.

The third one is the most instructive. Say why.

---

# From Thursday: types

All of this is in the `button-ts` project.

## 4. A Badge component, typed from the start

Build it next to `Button.tsx`, in the same project.

- [ ] `children`, required.
- [ ] `variant`, a union. Your choice of values, at least three.
- [ ] `size`, a union of `'sm' | 'md' | 'lg'`, optional, defaulting to
      `'md'`.
- [ ] Everything a real `<span>` accepts, so somebody can pass `onClick` or
      `className` without you listing them.
- [ ] Use it at least four times in `App.tsx`, with different props.

You wrote all four of those things for `Button` in class. This is the same
moves in a different order, which is the point.

## 5. Use it wrong, four times

The same four mistakes as step 7 of Thursday's class, on your Badge. For each
one, **paste the error TypeScript gave you into a comment**, then fix it.

- [ ] A `variant` value that is not in your union.
- [ ] A typo in a prop name.
- [ ] No children at all.
- [ ] A handler prop given a string instead of a function.

I want the error text, not a description of it. Reading them is the skill.

## 6. The one that needs a different shape

Add an **optional** `icon` prop to Badge. Then make this rule true:

> If there is an icon, there must also be an `iconLabel` for screen readers.
> An icon with a label is fine. Neither is fine. **An icon with no label
> should be an error.**

- [ ] Have a go at it.
- [ ] Whether or not you get it working, write down in a comment **why two
      optional props cannot express that rule.**

That sentence is the actual assignment, and it is the same problem as the five
booleans in class: two optional props let you have one without the other, so
the shape has to change rather than the annotations.

You have not been shown the answer. Searching for it is allowed, and if you
find it, say in your own words what it does.

## 7. Two short questions

In a comment at the top of `Badge.tsx`:

- [ ] **What does `any` do, and why is one `any` worse than it looks?**
- [ ] **Your Button is fully typed. A component that fetches user data from a
      server and renders it is also fully typed. Is TypeScript protecting
      those two equally? Why not?**

The second one is the most important thing from Thursday. Two or three
sentences.

## 8. Check it the way I will

- [ ] `npm run build` succeeds. It runs `tsc --noEmit` first, so if the types
      do not line up, nothing gets built.
- [ ] Search your project for `any`. For each one, remove it or write one line
      saying why it has to stay.
- [ ] Is there a `.jsx` file left in `src/`? There should not be.

## Looking ahead

**Tuesday 8 December is the last teaching class.** Dec 10 is final
presentations.

If you want more TypeScript than one component's worth, [ClassC.md](ClassC.md)
converts the entire todo list and the finished code is in
`end-of-class/todo-list-ts/`. It is optional, and it is built from the same
four pieces you learned on Thursday.

## Submitting

```bash
git add .
git commit -m "week 14 homework"
git push
```
