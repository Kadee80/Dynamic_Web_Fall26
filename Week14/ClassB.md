# Week 14: TypeScript, on one small component

*A first look at TypeScript, on a component you already know · ~110 min of live coding*

> **Following along at home?** Work through the steps in order. Each step shows what changed, and the full file underneath it. If you get lost, the finished code is in `end-of-class/`.

Back in Week 4 we built a `Button` component, and it has a comment in it that says React no longer checks PropTypes, so either you check props by hand or you use TypeScript. Underneath that comment there is a block that counts how many colour props you passed and shouts into the console if it is more than one.

Today we build that component again, from scratch, in TypeScript, and that counting block goes in the bin.

Before we being coding, [let's take a look at some syntax, vocab, and tips](https://docs.google.com/presentation/d/1hgxsUXywBRr2wMpcDnHdPmZQPqcs1m23yw2iG8iKeQY/edit?usp=sharing).

**You have not used TypeScript before and that is the point.** We are doing one small component rather than converting a whole app, and the entire language surface for today is four things: `interface`, a question mark, the `|` symbol, and one colon in a function signature.

**Start from `starter/button-ts`.** It is a project with TypeScript already set up, so none of today is spent fighting configuration.

```bash
cp -R Week14/starter/button-ts ~/your-hw-repo/
cd button-ts
npm install
npm run dev
```

**Today is remote**, so the notes ask you to paste things in the chat at three points. Please do, it is the only way I can tell whether the room is with me.

The bigger example, where a whole Redux app gets converted, is [ClassC.md](ClassC.md). It is there to read when you want it, and it is not today.

---

## Steps

1. [The project, and the four things that are different](#step-1)
2. [The smallest component worth typing](#step-2)
3. [An optional prop, and what the editor starts doing for you](#step-3)
4. [The Week 4 shape, in TypeScript, and why it did not help](#step-4)
5. [One union type, and eleven lines get deleted](#step-5)
6. [Everything a real button can do, for one line](#step-6)
7. [Break it on purpose](#step-7)
8. [What today did not do](#step-8)
9. [Exercise: a second component, your turn](#step-9)

---

<a id="step-1"></a>

## Step 1: The project, and the four things that are different

Copy `starter/button-ts`, install, run it. Then open the files and look at what is not like every other React project you have made.

**One: the extensions are `.tsx`.** A file with JSX in it is `.tsx`, a file without is `.ts`. Same rule as `.jsx` versus `.js`, one letter along.

**Two: `tsconfig.json` exists.** Read the comments in it if you like, but the only line that matters today is `"strict": true`, which turns on the checking that makes this worth doing.

**Three: `npm run build` is `tsc --noEmit && vite build`.** The `&&` means that if the types do not line up, nothing gets built. A mistake becomes a failed build instead of a broken deploy.

**Four: there is a `!` in `main.tsx`.** Look at it now, because it is the first real thing TypeScript will say to you. `document.getElementById('root')` can return null, since there might be no element with that id, and `createRoot` will not accept a maybe-null. The `!` is you saying 'I have read the HTML, it is there'. It checks nothing. It is a promise.

Nothing else about this project is unusual. Same React, same Tailwind, same two class-name helpers as Week 4.

> **If you opened the folder in VS Code first, every file is covered in red.** That is expected and it is not your code. Before `npm install` there is no `node_modules`, so React is not there to be found, and the editor says so about every line it touches:
> ```
> This JSX tag requires the module path 'react/jsx-runtime'
> to exist, but none could be found.
> Cannot find module 'react' or its corresponding type declarations.
> ```
> **Run `npm install` and they all go at once.** If a few linger afterwards, the editor is holding a stale answer: open the command palette and run **TypeScript: Restart TS Server**, or just close the file and reopen it.

**Checkpoint.** Run `npx tsc --noEmit` and paste the result in the chat. The right answer is **nothing at all**.

```bash
npm install && npm run dev
```

**`package.json`**  (new file)

```json
{
  "name": "button-ts",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc --noEmit && vite build",
    "typecheck": "tsc --noEmit",
    "preview": "vite preview"
  },
  "dependencies": {
    "classnames": "^2.5.1",
    "react": "^19.1.1",
    "react-dom": "^19.1.1",
    "react-icons": "^5.4.0",
    "tailwind-merge": "^3.3.1"
  },
  "devDependencies": {
    "@tailwindcss/vite": "^4.1.0",
    "@types/react": "^19.1.0",
    "@types/react-dom": "^19.1.0",
    "@vitejs/plugin-react": "^4.3.4",
    "tailwindcss": "^4.1.0",
    "typescript": "^5.7.0",
    "vite": "^6.0.7"
  }
}
```

**`tsconfig.json`**  (new file)

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "bundler",

    // "react-jsx" is what lets you write JSX without importing React
    // at the top of every file. It is why main.tsx is the only place
    // you will see `import React`.
    "jsx": "react-jsx",

    "isolatedModules": true,
    "resolveJsonModule": true,

    // TypeScript never produces JavaScript here. Vite does the
    // compiling; tsc only ever reads the code and complains.
    "noEmit": true,

    // Do not typecheck inside node_modules. Other people's problems.
    "skipLibCheck": true,

    // The one that matters. Turning this off makes most of the
    // checking go away, which rather defeats the point.
    "strict": true,

    "noUnusedLocals": true,
    "noUnusedParameters": true
  },
  "include": ["src"]
}
```

**`vite.config.ts`**  (new file)

```ts
// Note the extension: in a TypeScript project even the config is
// TypeScript. Nothing else about this file changes.
import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
})
```

**`index.html`**  (new file)

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Button, in TypeScript</title>
  </head>
  <body>
    <div id="root"></div>
    <!-- .tsx, not .jsx. This path is a real file path and nothing
         will fix it for you if it is wrong. -->
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

**`src/index.css`**  (new file)

```css
@import 'tailwindcss';
```

**`src/main.tsx`**  (new file)

```tsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import './index.css'
import App from './App'

// getElementById can return null, because there might be no element
// with that id. TypeScript is right to worry and will not let you hand
// a maybe-null to createRoot.
//
// The ! on the end says "I have read the HTML, it is there." It checks
// nothing. It is a promise you are making, and if you are wrong you get
// exactly the crash you would have had anyway.
const root = ReactDOM.createRoot(document.getElementById('root')!)

root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
```

**`src/App.tsx`**  (new file)

```tsx
/* The starter's placeholder, so the project runs the moment you copy it.
   Step 2 replaces this. */

const App = () => {
  return (
    <div className="mx-auto max-w-xl p-8">
      <h1 className="text-3xl">Button, in TypeScript</h1>
      <p className="mt-2 text-gray-600">Nothing here yet.</p>
    </div>
  )
}

export default App
```

---

<a id="step-2"></a>

## Step 2: The smallest component worth typing

A button that takes a label and renders it. Two new things in the whole file.

**`interface ButtonProps`** is a written-down description of the shape of an object. That is genuinely all it is. The name is a convention, `<ComponentName>Props`, and you should follow it because everyone does.

**`props: ButtonProps`** is one colon and one word, and it is the only annotation in the file. From here on the editor knows what is in `props`.

Two details in the interface itself. **`children` has no question mark**, which means it is required: a button with nothing in it is now impossible rather than merely a bad idea. And **`React.ReactNode`** is the type of anything React can render, deliberately wide, because `<Button>Buy now</Button>` and `<Button><GoBell />Buy now</Button>` both have to be legal.

Compare it with Week 4, which started `const Button = (props) => {`. The only way to find out what that one accepted was to read the destructuring underneath and guess.

**`src/components/Button.tsx`**  (new file)

```tsx
/* ==========================================================================
   The smallest component that is worth typing.

   It takes one thing, children, and renders a button. Everything else
   today is added on top of this.
   ========================================================================== */

// An INTERFACE is a written-down description of the shape of an object.
// That is the whole idea. This one describes the props object that this
// component expects to be handed.
//
// The name is ours. ButtonProps is a convention, not a rule, but calling
// it <ComponentName>Props is what everyone does and you should too.
interface ButtonProps {
  // React.ReactNode is the type of "anything React can render": a string,
  // a number, an element, an array of them, null.
  //
  // It has to be that wide, because both of these have to be legal:
  //     <Button>Buy now</Button>
  //     <Button><GoBell />Buy now</Button>
  //
  // There is no question mark after children, which means it is REQUIRED.
  // A button with nothing in it is a bug, and this is us deciding that
  // nobody gets to ship that bug.
  children: React.ReactNode
}

// `props: ButtonProps` is the only annotation in the file. One colon and
// one word, and from here on the editor knows what props contains.
//
// Compare with Week 4, where the component started `const Button = (props)
// => {` and the only way to learn what it accepted was to read the
// destructuring underneath and guess.
const Button = (props: ButtonProps) => {
  const {children} = props

  return (
    <button className="flex items-center gap-2 px-8 py-3 border">
      {children}
    </button>
  )
}

export default Button
```

**`src/App.tsx`**

What changed:

```diff
@@ -1,10 +1,12 @@
-/* The starter's placeholder, so the project runs the moment you copy it.
-   Step 2 replaces this. */
+import Button from './components/Button'
 
+// No types anywhere in this file, and none needed. A component that takes
+// no props has nothing to describe.
 const App = () => {
   return (
-    <div className="mx-auto max-w-xl p-8">
-      <h1 className="text-3xl">Button, in TypeScript</h1>
-      <p className="mt-2 text-gray-600">Nothing here yet.</p>
+    <div className="mx-auto max-w-xl p-8 flex flex-col gap-3 items-start">
+      <h1 className="text-3xl mb-2">Button, in TypeScript</h1>
+
+      <Button>Buy now</Button>
     </div>
   )
```

<details>
<summary>Full file after this step</summary>

```tsx
import Button from './components/Button'

// No types anywhere in this file, and none needed. A component that takes
// no props has nothing to describe.
const App = () => {
  return (
    <div className="mx-auto max-w-xl p-8 flex flex-col gap-3 items-start">
      <h1 className="text-3xl mb-2">Button, in TypeScript</h1>

      <Button>Buy now</Button>
    </div>
  )
}

export default App
```

</details>

---

<a id="step-3"></a>

## Step 3: An optional prop, and what the editor starts doing for you

Add `rounded`, and bring in the two class-name helpers from Week 4.

**The question mark is the whole step.** `rounded?: boolean` means the prop may be left off. Without it, every `<Button>` in the app would be an error until you passed it.

Hover `rounded` inside the component. It says `boolean | undefined`, not `boolean`, because an optional prop that nobody passed arrives as undefined and TypeScript will not let you forget that.

Now go to `App.tsx` and start typing `<Button r` and stop. **The editor offers you `rounded`.** Nobody wrote that autocomplete. It is reading the interface, which means it is documentation that cannot drift out of date, because it is the code.

**`classnames` and `tailwind-merge` needed no extra setup.** Both ship their own type descriptions inside the package. Some older libraries do not, and for those you install a separate `@types/something`, which is exactly what `@types/react` in `package.json` is: React itself is not written in TypeScript.

**`src/components/Button.tsx`**

What changed:

```diff
@@ -1,43 +1,39 @@
-/* ==========================================================================
-   The smallest component that is worth typing.
+import cx from 'classnames'
+import {twMerge} from 'tailwind-merge'
 
-   It takes one thing, children, and renders a button. Everything else
-   today is added on top of this.
-   ========================================================================== */
+interface ButtonProps {
+  children: React.ReactNode
 
-// An INTERFACE is a written-down description of the shape of an object.
-// That is the whole idea. This one describes the props object that this
-// component expects to be handed.
-//
-// The name is ours. ButtonProps is a convention, not a rule, but calling
-// it <ComponentName>Props is what everyone does and you should too.
-interface ButtonProps {
-  // React.ReactNode is the type of "anything React can render": a string,
-  // a number, an element, an array of them, null.
+  // THE QUESTION MARK MEANS OPTIONAL.
   //
-  // It has to be that wide, because both of these have to be legal:
-  //     <Button>Buy now</Button>
-  //     <Button><GoBell />Buy now</Button>
+  // With it, <Button>Hi</Button> is fine. Without it, leaving rounded off
+  // would be an error, the same way leaving children off is.
   //
-  // There is no question mark after children, which means it is REQUIRED.
-  // A button with nothing in it is a bug, and this is us deciding that
-  // nobody gets to ship that bug.
-  children: React.ReactNode
+  // Optional props arrive as `undefined` when nobody passes them, and
+  // TypeScript knows that. Hover rounded inside the component and it says
+  // `boolean | undefined`, not `boolean`. That is it warning you, quite
+  // correctly, that you cannot assume it is there.
+  rounded?: boolean
 }
 
-// `props: ButtonProps` is the only annotation in the file. One colon and
-// one word, and from here on the editor knows what props contains.
-//
-// Compare with Week 4, where the component started `const Button = (props)
-// => {` and the only way to learn what it accepted was to read the
-// destructuring underneath and guess.
 const Button = (props: ButtonProps) => {
-  const {children} = props
+  const {children, rounded} = props
 
-  return (
-    <button className="flex items-center gap-2 px-8 py-3 border">
-      {children}
-    </button>
+  const baseClass = 'flex items-center gap-2 px-8 py-3 border'
+
+  // Same two libraries as Week 4, and they need no extra setup here.
+  // Both ship their own type descriptions inside the package, so
+  // TypeScript already knows what cx and twMerge take and return.
+  //
+  // Some older libraries do not, and for those you install a separate
+  // @types/whatever package. That is what @types/react in package.json
+  // is: React itself is not written in TypeScript.
+  const classes = twMerge(
+    cx(baseClass, {
+      'rounded-full': rounded,
+    })
   )
+
+  return <button className={classes}>{children}</button>
 }
 
```

<details>
<summary>Full file after this step</summary>

```tsx
import cx from 'classnames'
import {twMerge} from 'tailwind-merge'

interface ButtonProps {
  children: React.ReactNode

  // THE QUESTION MARK MEANS OPTIONAL.
  //
  // With it, <Button>Hi</Button> is fine. Without it, leaving rounded off
  // would be an error, the same way leaving children off is.
  //
  // Optional props arrive as `undefined` when nobody passes them, and
  // TypeScript knows that. Hover rounded inside the component and it says
  // `boolean | undefined`, not `boolean`. That is it warning you, quite
  // correctly, that you cannot assume it is there.
  rounded?: boolean
}

const Button = (props: ButtonProps) => {
  const {children, rounded} = props

  const baseClass = 'flex items-center gap-2 px-8 py-3 border'

  // Same two libraries as Week 4, and they need no extra setup here.
  // Both ship their own type descriptions inside the package, so
  // TypeScript already knows what cx and twMerge take and return.
  //
  // Some older libraries do not, and for those you install a separate
  // @types/whatever package. That is what @types/react in package.json
  // is: React itself is not written in TypeScript.
  const classes = twMerge(
    cx(baseClass, {
      'rounded-full': rounded,
    })
  )

  return <button className={classes}>{children}</button>
}

export default Button
```

</details>

**`src/App.tsx`**

What changed:

```diff
@@ -1,6 +1,4 @@
 import Button from './components/Button'
 
-// No types anywhere in this file, and none needed. A component that takes
-// no props has nothing to describe.
 const App = () => {
   return (
@@ -9,4 +7,8 @@
 
       <Button>Buy now</Button>
+
+      {/* rounded is optional, so this is legal and so is leaving it off.
+          Try typing `round` and see what the editor offers you. */}
+      <Button rounded>Rounded</Button>
     </div>
   )
```

<details>
<summary>Full file after this step</summary>

```tsx
import Button from './components/Button'

const App = () => {
  return (
    <div className="mx-auto max-w-xl p-8 flex flex-col gap-3 items-start">
      <h1 className="text-3xl mb-2">Button, in TypeScript</h1>

      <Button>Buy now</Button>

      {/* rounded is optional, so this is legal and so is leaving it off.
          Try typing `round` and see what the editor offers you. */}
      <Button rounded>Rounded</Button>
    </div>
  )
}

export default App
```

</details>

---

<a id="step-4"></a>

## Step 4: The Week 4 shape, in TypeScript, and why it did not help

Now the colours, written the way Week 4 wrote them: five independent optional booleans, and the counting block that warns when more than one is true.

Type it out. It all typechecks. Then try this in `App.tsx`:

```tsx
<Button primary danger>Two colours at once</Button>
```

**It compiles. Cleanly. No error anywhere.**

Sit with that for a moment, because it is the most useful thing in today's class. We have added types to every prop and the original bug is still completely available.

Why: nothing in the interface says *only one of these*. There are five separate optional booleans, so TypeScript is dutifully allowing all thirty-two combinations, of which exactly five make sense. It is checking what we told it, and we told it something sloppy.

So the counting block is still there, still running on every render, still shouting into a console nobody has open.

**Adding types to a bad shape gives you a well documented bad shape.** The fix is not a better annotation.

**Checkpoint.** Paste `primary danger compiles` in the chat once you have seen it do so.

**`src/components/Button.tsx`**

What changed:

```diff
@@ -2,33 +2,58 @@
 import {twMerge} from 'tailwind-merge'
 
+/* ==========================================================================
+   THE WEEK 4 SHAPE, WRITTEN IN TYPESCRIPT.
+
+   This is the component you already have, with types bolted on. Read it,
+   then read the note at the bottom, because the point of this step is
+   that the types have NOT fixed the thing that was wrong with it.
+   ========================================================================== */
+
 interface ButtonProps {
   children: React.ReactNode
+  rounded?: boolean
 
-  // THE QUESTION MARK MEANS OPTIONAL.
-  //
-  // With it, <Button>Hi</Button> is fine. Without it, leaving rounded off
-  // would be an error, the same way leaving children off is.
-  //
-  // Optional props arrive as `undefined` when nobody passes them, and
-  // TypeScript knows that. Hover rounded inside the component and it says
-  // `boolean | undefined`, not `boolean`. That is it warning you, quite
-  // correctly, that you cannot assume it is there.
-  rounded?: boolean
+  // Five colours, five independent booleans, exactly as in Week 4.
+  primary?: boolean
+  secondary?: boolean
+  success?: boolean
+  warning?: boolean
+  danger?: boolean
 }
 
 const Button = (props: ButtonProps) => {
-  const {children, rounded} = props
+  const {children, rounded, primary, secondary, success, warning, danger} =
+    props
+
+  // And here is the problem, still here, still needing this block.
+  //
+  // Nothing in the interface above says "only one of these five". They are
+  // five separate optional booleans, so <Button primary danger> typechecks
+  // perfectly and produces a button with two conflicting colour classes.
+  //
+  // So we are still counting them at runtime, and still warning into a
+  // console that nobody has open.
+  const count =
+    Number(!!primary) +
+    Number(!!secondary) +
+    Number(!!success) +
+    Number(!!warning) +
+    Number(!!danger)
+
+  if (count > 1) {
+    console.warn(
+      'You silly goose! Only one of primary, secondary, success, warning, danger can be TRUE!'
+    )
+  }
 
   const baseClass = 'flex items-center gap-2 px-8 py-3 border'
 
-  // Same two libraries as Week 4, and they need no extra setup here.
-  // Both ship their own type descriptions inside the package, so
-  // TypeScript already knows what cx and twMerge take and return.
-  //
-  // Some older libraries do not, and for those you install a separate
-  // @types/whatever package. That is what @types/react in package.json
-  // is: React itself is not written in TypeScript.
   const classes = twMerge(
     cx(baseClass, {
+      'bg-blue-500 border-blue-500 text-white': primary,
+      'bg-gray-900 border-gray-900 text-white': secondary,
+      'bg-green-500 border-green-500 text-white': success,
+      'bg-orange-400 border-orange-500 text-white': warning,
+      'bg-red-600 border-red-600 text-white': danger,
       'rounded-full': rounded,
     })
@@ -40,2 +65,15 @@
 export default Button
 
+/* --------------------------------------------------------------------------
+   THE LESSON OF THIS STEP
+
+   Adding types to a bad shape gives you a well documented bad shape.
+
+   TypeScript checks what you told it. We told it there are five booleans,
+   so it is dutifully allowing all thirty-two combinations of them, of
+   which exactly five make sense.
+
+   The fix is not a better annotation. It is a better shape, and that is
+   the next step.
+   -------------------------------------------------------------------------- */
+
```

<details>
<summary>Full file after this step</summary>

```tsx
import cx from 'classnames'
import {twMerge} from 'tailwind-merge'

/* ==========================================================================
   THE WEEK 4 SHAPE, WRITTEN IN TYPESCRIPT.

   This is the component you already have, with types bolted on. Read it,
   then read the note at the bottom, because the point of this step is
   that the types have NOT fixed the thing that was wrong with it.
   ========================================================================== */

interface ButtonProps {
  children: React.ReactNode
  rounded?: boolean

  // Five colours, five independent booleans, exactly as in Week 4.
  primary?: boolean
  secondary?: boolean
  success?: boolean
  warning?: boolean
  danger?: boolean
}

const Button = (props: ButtonProps) => {
  const {children, rounded, primary, secondary, success, warning, danger} =
    props

  // And here is the problem, still here, still needing this block.
  //
  // Nothing in the interface above says "only one of these five". They are
  // five separate optional booleans, so <Button primary danger> typechecks
  // perfectly and produces a button with two conflicting colour classes.
  //
  // So we are still counting them at runtime, and still warning into a
  // console that nobody has open.
  const count =
    Number(!!primary) +
    Number(!!secondary) +
    Number(!!success) +
    Number(!!warning) +
    Number(!!danger)

  if (count > 1) {
    console.warn(
      'You silly goose! Only one of primary, secondary, success, warning, danger can be TRUE!'
    )
  }

  const baseClass = 'flex items-center gap-2 px-8 py-3 border'

  const classes = twMerge(
    cx(baseClass, {
      'bg-blue-500 border-blue-500 text-white': primary,
      'bg-gray-900 border-gray-900 text-white': secondary,
      'bg-green-500 border-green-500 text-white': success,
      'bg-orange-400 border-orange-500 text-white': warning,
      'bg-red-600 border-red-600 text-white': danger,
      'rounded-full': rounded,
    })
  )

  return <button className={classes}>{children}</button>
}

export default Button

/* --------------------------------------------------------------------------
   THE LESSON OF THIS STEP

   Adding types to a bad shape gives you a well documented bad shape.

   TypeScript checks what you told it. We told it there are five booleans,
   so it is dutifully allowing all thirty-two combinations of them, of
   which exactly five make sense.

   The fix is not a better annotation. It is a better shape, and that is
   the next step.
   -------------------------------------------------------------------------- */
```

</details>

---

<a id="step-5"></a>

## Step 5: One union type, and eleven lines get deleted

```ts
type Variant = 'primary' | 'secondary' | 'success' | 'warning' | 'danger'
```

Read the `|` as **or**. A Variant is one of exactly those five strings. Not `string`: those five. `'purple'` is not a Variant and neither is `'Primary'` with a capital P.

Five props become one, and it is optional with a default:

```ts
variant?: Variant
```

```ts
const {children, rounded, variant = 'primary'} = props
```

That default does two jobs. It fills in the value, and it **narrows the type**: outside the component `variant` is `Variant | undefined`, inside it, after that line, it is always a real Variant. Hover it and watch the type change.

**Now delete the counting block.** Not comment it out. Delete it. There is nothing for it to catch: `variant` holds one value, so two colours at once cannot be expressed, never mind passed. A whole category of bug stopped existing because we described the data better.

Then in `App.tsx`, type `variant="` and stop. The editor lists the five. Type `"purple"` and it goes red before you have run anything.

**`src/components/Button.tsx`**

What changed:

```diff
@@ -3,10 +3,17 @@
 
 /* ==========================================================================
-   THE WEEK 4 SHAPE, WRITTEN IN TYPESCRIPT.
+   A UNION TYPE, AND THE RUNTIME CHECK DISAPPEARS.
+   ========================================================================== */
 
-   This is the component you already have, with types bolted on. Read it,
-   then read the note at the bottom, because the point of this step is
-   that the types have NOT fixed the thing that was wrong with it.
-   ========================================================================== */
+// Read the | as "or". A Variant is one of exactly these five strings.
+//
+// Not `string`. Five specific strings. 'purple' is not a Variant and
+// neither is 'Primary' with a capital P.
+//
+// This single line is the whole reason we are doing this lesson. Last
+// step had five booleans and thirty-two combinations. This has one value
+// and five possibilities, and four of the thirty-two were never valid
+// anyway.
+type Variant = 'primary' | 'secondary' | 'success' | 'warning' | 'danger'
 
 interface ButtonProps {
@@ -14,36 +21,31 @@
   rounded?: boolean
 
-  // Five colours, five independent booleans, exactly as in Week 4.
-  primary?: boolean
-  secondary?: boolean
-  success?: boolean
-  warning?: boolean
-  danger?: boolean
+  // One prop instead of five. Optional, because we are about to give it a
+  // sensible default.
+  //
+  // Hover this in your editor and it offers you the five values. That
+  // autocomplete is documentation that cannot go stale, because it IS the
+  // code.
+  variant?: Variant
 }
 
 const Button = (props: ButtonProps) => {
-  const {children, rounded, primary, secondary, success, warning, danger} =
-    props
+  const {
+    children,
+    rounded,
+    // A DEFAULT VALUE, in the destructuring. Because variant is optional
+    // it can arrive as undefined, and this says what to use when it does.
+    //
+    // This also narrows the type: outside the component variant is
+    // `Variant | undefined`, but inside it, after this line, TypeScript
+    // knows it is always a real Variant. Hover it and see.
+    variant = 'primary',
+  } = props
 
-  // And here is the problem, still here, still needing this block.
-  //
-  // Nothing in the interface above says "only one of these five". They are
-  // five separate optional booleans, so <Button primary danger> typechecks
-  // perfectly and produces a button with two conflicting colour classes.
-  //
-  // So we are still counting them at runtime, and still warning into a
-  // console that nobody has open.
-  const count =
-    Number(!!primary) +
-    Number(!!secondary) +
-    Number(!!success) +
-    Number(!!warning) +
-    Number(!!danger)
-
-  if (count > 1) {
-    console.warn(
-      'You silly goose! Only one of primary, secondary, success, warning, danger can be TRUE!'
-    )
-  }
+  /* THE COUNT CHECK IS GONE.
+     Not commented out. Deleted. There is nothing for it to catch: variant
+     holds one value, so two colours at once cannot be expressed, let alone
+     passed. A whole category of bug stopped existing because we described
+     the data better. */
 
   const baseClass = 'flex items-center gap-2 px-8 py-3 border'
@@ -51,9 +53,11 @@
   const classes = twMerge(
     cx(baseClass, {
-      'bg-blue-500 border-blue-500 text-white': primary,
-      'bg-gray-900 border-gray-900 text-white': secondary,
-      'bg-green-500 border-green-500 text-white': success,
-      'bg-orange-400 border-orange-500 text-white': warning,
-      'bg-red-600 border-red-600 text-white': danger,
+      // Comparisons now, instead of bare booleans. Slightly more to type,
+      // and only one of them can possibly be true.
+      'bg-blue-500 border-blue-500 text-white': variant === 'primary',
+      'bg-gray-900 border-gray-900 text-white': variant === 'secondary',
+      'bg-green-500 border-green-500 text-white': variant === 'success',
+      'bg-orange-400 border-orange-500 text-white': variant === 'warning',
+      'bg-red-600 border-red-600 text-white': variant === 'danger',
       'rounded-full': rounded,
     })
@@ -65,15 +69,2 @@
 export default Button
 
-/* --------------------------------------------------------------------------
-   THE LESSON OF THIS STEP
-
-   Adding types to a bad shape gives you a well documented bad shape.
-
-   TypeScript checks what you told it. We told it there are five booleans,
-   so it is dutifully allowing all thirty-two combinations of them, of
-   which exactly five make sense.
-
-   The fix is not a better annotation. It is a better shape, and that is
-   the next step.
-   -------------------------------------------------------------------------- */
-
```

<details>
<summary>Full file after this step</summary>

```tsx
import cx from 'classnames'
import {twMerge} from 'tailwind-merge'

/* ==========================================================================
   A UNION TYPE, AND THE RUNTIME CHECK DISAPPEARS.
   ========================================================================== */

// Read the | as "or". A Variant is one of exactly these five strings.
//
// Not `string`. Five specific strings. 'purple' is not a Variant and
// neither is 'Primary' with a capital P.
//
// This single line is the whole reason we are doing this lesson. Last
// step had five booleans and thirty-two combinations. This has one value
// and five possibilities, and four of the thirty-two were never valid
// anyway.
type Variant = 'primary' | 'secondary' | 'success' | 'warning' | 'danger'

interface ButtonProps {
  children: React.ReactNode
  rounded?: boolean

  // One prop instead of five. Optional, because we are about to give it a
  // sensible default.
  //
  // Hover this in your editor and it offers you the five values. That
  // autocomplete is documentation that cannot go stale, because it IS the
  // code.
  variant?: Variant
}

const Button = (props: ButtonProps) => {
  const {
    children,
    rounded,
    // A DEFAULT VALUE, in the destructuring. Because variant is optional
    // it can arrive as undefined, and this says what to use when it does.
    //
    // This also narrows the type: outside the component variant is
    // `Variant | undefined`, but inside it, after this line, TypeScript
    // knows it is always a real Variant. Hover it and see.
    variant = 'primary',
  } = props

  /* THE COUNT CHECK IS GONE.
     Not commented out. Deleted. There is nothing for it to catch: variant
     holds one value, so two colours at once cannot be expressed, let alone
     passed. A whole category of bug stopped existing because we described
     the data better. */

  const baseClass = 'flex items-center gap-2 px-8 py-3 border'

  const classes = twMerge(
    cx(baseClass, {
      // Comparisons now, instead of bare booleans. Slightly more to type,
      // and only one of them can possibly be true.
      'bg-blue-500 border-blue-500 text-white': variant === 'primary',
      'bg-gray-900 border-gray-900 text-white': variant === 'secondary',
      'bg-green-500 border-green-500 text-white': variant === 'success',
      'bg-orange-400 border-orange-500 text-white': variant === 'warning',
      'bg-red-600 border-red-600 text-white': variant === 'danger',
      'rounded-full': rounded,
    })
  )

  return <button className={classes}>{children}</button>
}

export default Button
```

</details>

**`src/App.tsx`**

What changed:

```diff
@@ -6,9 +6,21 @@
       <h1 className="text-3xl mb-2">Button, in TypeScript</h1>
 
+      {/* variant is optional and defaults to primary */}
       <Button>Buy now</Button>
 
-      {/* rounded is optional, so this is legal and so is leaving it off.
-          Try typing `round` and see what the editor offers you. */}
-      <Button rounded>Rounded</Button>
+      <Button variant="secondary" rounded>
+        Secondary
+      </Button>
+
+      <Button variant="danger">Delete</Button>
+
+      <Button variant="warning" rounded>
+        Are you sure?
+      </Button>
+
+      {/* Type variant=" and stop. The editor lists the five. Now try
+          typing 'purple' and watch it go red before you have run
+          anything. */}
+      <Button variant="success">Success</Button>
     </div>
   )
```

<details>
<summary>Full file after this step</summary>

```tsx
import Button from './components/Button'

const App = () => {
  return (
    <div className="mx-auto max-w-xl p-8 flex flex-col gap-3 items-start">
      <h1 className="text-3xl mb-2">Button, in TypeScript</h1>

      {/* variant is optional and defaults to primary */}
      <Button>Buy now</Button>

      <Button variant="secondary" rounded>
        Secondary
      </Button>

      <Button variant="danger">Delete</Button>

      <Button variant="warning" rounded>
        Are you sure?
      </Button>

      {/* Type variant=" and stop. The editor lists the five. Now try
          typing 'purple' and watch it go red before you have run
          anything. */}
      <Button variant="success">Success</Button>
    </div>
  )
}

export default App
```

</details>

---

<a id="step-6"></a>

## Step 6: Everything a real button can do, for one line

Our Button still cannot take an `onClick`, which makes it fairly useless. In Week 4 that worked because of `...otherProps` being spread onto the real `<button>`.

The typed version of that is one line in the interface:

```ts
interface ButtonProps extends React.ComponentPropsWithoutRef<'button'> {
```

Read it as **everything a real `<button>` accepts, plus the things below**. That is `onClick`, `type`, `disabled`, `className`, `aria-label` and the other couple of hundred, all available and all **checked**. Pass `onClick` a string and you will hear about it.

The angle brackets are an argument, like a function argument, except it is a type rather than a value. `<'button'>` says which element we mean. That is as much as you need about generics today.

Add `outline` while we are here, and the component is finished. Compare it to Week 4: no PropTypes, no counting, no console.warn, and it does more.

Try `<Button variant="secondary" disabled>` in App. `disabled` is not a prop we declared anywhere, and it works, and it is typechecked.

**`src/components/Button.tsx`**

What changed:

```diff
@@ -3,56 +3,82 @@
 
 /* ==========================================================================
-   A UNION TYPE, AND THE RUNTIME CHECK DISAPPEARS.
+   STEP ONE OF ANY TYPED COMPONENT: say what it needs.
+
+   In Week 4 this component took nine props and nothing anywhere said so.
+   You found out what it accepted by reading the destructuring at the top
+   and guessing. This block is that guess, written down and enforced.
    ========================================================================== */
 
-// Read the | as "or". A Variant is one of exactly these five strings.
+// A UNION TYPE. The | reads as "or", so a Variant is one of exactly these
+// five strings and nothing else. Not any string: these five.
 //
-// Not `string`. Five specific strings. 'purple' is not a Variant and
-// neither is 'Primary' with a capital P.
-//
-// This single line is the whole reason we are doing this lesson. Last
-// step had five booleans and thirty-two combinations. This has one value
-// and five possibilities, and four of the thirty-two were never valid
-// anyway.
+// This one line is the whole reason we are here. In Week 4 the colour was
+// five separate boolean props, which meant nothing stopped you passing two
+// at once, so the component had to count them at runtime and console.warn
+// at you. A union makes the broken version impossible to type, which is
+// better than catching it after the fact.
 type Variant = 'primary' | 'secondary' | 'success' | 'warning' | 'danger'
 
-interface ButtonProps {
+// An INTERFACE is a description of the shape of an object. That is all it
+// is. This one describes the props object this component expects.
+//
+// `extends React.ComponentPropsWithoutRef<'button'>` is doing a lot of
+// work in a few words: it means "everything a real <button> accepts, plus
+// the things below". That is how onClick, type, disabled, className and
+// the other 200 button attributes stay available without us listing them,
+// and how they stay CHECKED. Pass onClick a string and you will hear about
+// it.
+interface ButtonProps extends React.ComponentPropsWithoutRef<'button'> {
+  // No question mark: children is REQUIRED. A button with no label is a
+  // bug, and now it is a bug you cannot ship.
+  //
+  // React.ReactNode is the type of "anything React can render": a string,
+  // a number, an element, an array of those, null. It is deliberately
+  // wide, because <Button>Buy now</Button> and <Button><GoBell />Buy
+  // now</Button> both have to be legal.
   children: React.ReactNode
+
+  // The QUESTION MARK means optional. <Button>Hi</Button> with no variant
+  // is fine, and the default below fills it in.
+  //
+  // Hover `variant` in your editor and it will list the five allowed
+  // values. That autocomplete is not a nicety, it is the documentation
+  // that cannot go out of date.
+  variant?: Variant
+
   rounded?: boolean
-
-  // One prop instead of five. Optional, because we are about to give it a
-  // sensible default.
-  //
-  // Hover this in your editor and it offers you the five values. That
-  // autocomplete is documentation that cannot go stale, because it IS the
-  // code.
-  variant?: Variant
+  outline?: boolean
 }
 
+// props: ButtonProps is the only annotation in the whole component. One
+// word, and everything below it is checked.
+//
+// Note what is NOT here: no PropTypes, no runtime counting, no console
+// .warn. All of that was Week 4 working around a problem this line
+// removes.
 const Button = (props: ButtonProps) => {
   const {
     children,
+    // A DEFAULT VALUE. Because variant is optional it can arrive as
+    // undefined, and this says what to use when it does. TypeScript now
+    // knows that inside this function variant is always a real Variant,
+    // never undefined, so the checks below do not have to worry about it.
+    variant = 'primary',
     rounded,
-    // A DEFAULT VALUE, in the destructuring. Because variant is optional
-    // it can arrive as undefined, and this says what to use when it does.
-    //
-    // This also narrows the type: outside the component variant is
-    // `Variant | undefined`, but inside it, after this line, TypeScript
-    // knows it is always a real Variant. Hover it and see.
-    variant = 'primary',
+    outline,
+    // ...otherProps collects everything we did not name above: onClick,
+    // type, disabled, className, aria-label. Because of the `extends` in
+    // the interface, TypeScript knows exactly what can be in here.
+    ...otherProps
   } = props
-
-  /* THE COUNT CHECK IS GONE.
-     Not commented out. Deleted. There is nothing for it to catch: variant
-     holds one value, so two colours at once cannot be expressed, let alone
-     passed. A whole category of bug stopped existing because we described
-     the data better. */
 
   const baseClass = 'flex items-center gap-2 px-8 py-3 border'
 
   const classes = twMerge(
-    cx(baseClass, {
-      // Comparisons now, instead of bare booleans. Slightly more to type,
-      // and only one of them can possibly be true.
+    cx(otherProps.className, baseClass, {
+      // Compare these lines with the Week 4 version. There, each colour
+      // was its own boolean and two could be true at once. Here only one
+      // of these five can possibly be true, because variant is a single
+      // value. The bug is gone, and so is the code that policed it.
       'bg-blue-500 border-blue-500 text-white': variant === 'primary',
       'bg-gray-900 border-gray-900 text-white': variant === 'secondary',
@@ -60,9 +86,22 @@
       'bg-orange-400 border-orange-500 text-white': variant === 'warning',
       'bg-red-600 border-red-600 text-white': variant === 'danger',
+
       'rounded-full': rounded,
+
+      // outline turns the fill white and colours the text instead
+      'bg-white': outline,
+      'text-blue-500': outline && variant === 'primary',
+      'text-gray-900': outline && variant === 'secondary',
+      'text-green-500': outline && variant === 'success',
+      'text-orange-400': outline && variant === 'warning',
+      'text-red-600': outline && variant === 'danger',
     })
   )
 
-  return <button className={classes}>{children}</button>
+  return (
+    <button {...otherProps} className={classes}>
+      {children}
+    </button>
+  )
 }
 
```

<details>
<summary>Full file after this step</summary>

```tsx
import cx from 'classnames'
import {twMerge} from 'tailwind-merge'

/* ==========================================================================
   STEP ONE OF ANY TYPED COMPONENT: say what it needs.

   In Week 4 this component took nine props and nothing anywhere said so.
   You found out what it accepted by reading the destructuring at the top
   and guessing. This block is that guess, written down and enforced.
   ========================================================================== */

// A UNION TYPE. The | reads as "or", so a Variant is one of exactly these
// five strings and nothing else. Not any string: these five.
//
// This one line is the whole reason we are here. In Week 4 the colour was
// five separate boolean props, which meant nothing stopped you passing two
// at once, so the component had to count them at runtime and console.warn
// at you. A union makes the broken version impossible to type, which is
// better than catching it after the fact.
type Variant = 'primary' | 'secondary' | 'success' | 'warning' | 'danger'

// An INTERFACE is a description of the shape of an object. That is all it
// is. This one describes the props object this component expects.
//
// `extends React.ComponentPropsWithoutRef<'button'>` is doing a lot of
// work in a few words: it means "everything a real <button> accepts, plus
// the things below". That is how onClick, type, disabled, className and
// the other 200 button attributes stay available without us listing them,
// and how they stay CHECKED. Pass onClick a string and you will hear about
// it.
interface ButtonProps extends React.ComponentPropsWithoutRef<'button'> {
  // No question mark: children is REQUIRED. A button with no label is a
  // bug, and now it is a bug you cannot ship.
  //
  // React.ReactNode is the type of "anything React can render": a string,
  // a number, an element, an array of those, null. It is deliberately
  // wide, because <Button>Buy now</Button> and <Button><GoBell />Buy
  // now</Button> both have to be legal.
  children: React.ReactNode

  // The QUESTION MARK means optional. <Button>Hi</Button> with no variant
  // is fine, and the default below fills it in.
  //
  // Hover `variant` in your editor and it will list the five allowed
  // values. That autocomplete is not a nicety, it is the documentation
  // that cannot go out of date.
  variant?: Variant

  rounded?: boolean
  outline?: boolean
}

// props: ButtonProps is the only annotation in the whole component. One
// word, and everything below it is checked.
//
// Note what is NOT here: no PropTypes, no runtime counting, no console
// .warn. All of that was Week 4 working around a problem this line
// removes.
const Button = (props: ButtonProps) => {
  const {
    children,
    // A DEFAULT VALUE. Because variant is optional it can arrive as
    // undefined, and this says what to use when it does. TypeScript now
    // knows that inside this function variant is always a real Variant,
    // never undefined, so the checks below do not have to worry about it.
    variant = 'primary',
    rounded,
    outline,
    // ...otherProps collects everything we did not name above: onClick,
    // type, disabled, className, aria-label. Because of the `extends` in
    // the interface, TypeScript knows exactly what can be in here.
    ...otherProps
  } = props

  const baseClass = 'flex items-center gap-2 px-8 py-3 border'

  const classes = twMerge(
    cx(otherProps.className, baseClass, {
      // Compare these lines with the Week 4 version. There, each colour
      // was its own boolean and two could be true at once. Here only one
      // of these five can possibly be true, because variant is a single
      // value. The bug is gone, and so is the code that policed it.
      'bg-blue-500 border-blue-500 text-white': variant === 'primary',
      'bg-gray-900 border-gray-900 text-white': variant === 'secondary',
      'bg-green-500 border-green-500 text-white': variant === 'success',
      'bg-orange-400 border-orange-500 text-white': variant === 'warning',
      'bg-red-600 border-red-600 text-white': variant === 'danger',

      'rounded-full': rounded,

      // outline turns the fill white and colours the text instead
      'bg-white': outline,
      'text-blue-500': outline && variant === 'primary',
      'text-gray-900': outline && variant === 'secondary',
      'text-green-500': outline && variant === 'success',
      'text-orange-400': outline && variant === 'warning',
      'text-red-600': outline && variant === 'danger',
    })
  )

  return (
    <button {...otherProps} className={classes}>
      {children}
    </button>
  )
}

export default Button
```

</details>

**`src/App.tsx`**

What changed:

```diff
@@ -1,11 +1,36 @@
+import {GoBell, GoTrash} from 'react-icons/go'
 import Button from './components/Button'
 
+/* ==========================================================================
+   Nothing in this file is annotated, and that is normal. A component that
+   takes no props needs no types, and TypeScript works the rest out on its
+   own.
+
+   The interesting part is what happens when you get something WRONG in
+   here. Try the four experiments at the bottom.
+   ========================================================================== */
+
 const App = () => {
+  // No annotation needed anywhere in this file. TypeScript reads the
+  // 'Buy now' and concludes, on its own, that label is a string and will
+  // always be a string. Inference does most of the work in a React app,
+  // which is why typed React has far fewer annotations in it than people
+  // expect to see.
+  const label = 'Buy now'
+
+  const handleBuy = () => {
+    console.log('CLICK!')
+  }
+
   return (
     <div className="mx-auto max-w-xl p-8 flex flex-col gap-3 items-start">
       <h1 className="text-3xl mb-2">Button, in TypeScript</h1>
 
-      {/* variant is optional and defaults to primary */}
-      <Button>Buy now</Button>
+      {/* variant is optional, so leaving it off is legal and the default
+          in Button.tsx fills in 'primary' */}
+      <Button onClick={handleBuy}>
+        <GoBell />
+        {label}
+      </Button>
 
       <Button variant="secondary" rounded>
@@ -13,14 +38,45 @@
       </Button>
 
-      <Button variant="danger">Delete</Button>
+      <Button variant="danger" onClick={() => console.log('DELETE')}>
+        <GoTrash />
+        Delete
+      </Button>
 
-      <Button variant="warning" rounded>
+      <Button variant="warning" outline rounded>
         Are you sure?
       </Button>
 
-      {/* Type variant=" and stop. The editor lists the five. Now try
-          typing 'purple' and watch it go red before you have run
-          anything. */}
-      <Button variant="success">Success</Button>
+      <Button variant="success" outline>
+        Success
+      </Button>
+
+      {/* disabled is not a prop we declared. It works because our
+          interface extends the real button's props. */}
+      <Button variant="secondary" disabled>
+        Disabled
+      </Button>
+
+      {/* ----------------------------------------------------------------
+          FOUR THINGS TO TRY. Uncomment one at a time and read the error
+          BEFORE you fix it. None of these would have been caught in Week 4.
+
+          1. A colour that does not exist:
+             <Button variant="purple">Nope</Button>
+
+          2. A typo in a prop name:
+             <Button varient="danger">Nope</Button>
+
+          3. A button with no label at all:
+             <Button />
+
+          4. A handler that is not a function:
+             <Button onClick="handleBuy">Nope</Button>
+
+          5. Inference, with no types written at all. Change label above
+             to the number 7, then change {label} to {label.toUpperCase()}.
+             The error is about numbers not having toUpperCase, which is
+             the actual problem, and nobody ever told TypeScript what
+             label was.
+          ---------------------------------------------------------------- */}
     </div>
   )
```

<details>
<summary>Full file after this step</summary>

```tsx
import {GoBell, GoTrash} from 'react-icons/go'
import Button from './components/Button'

/* ==========================================================================
   Nothing in this file is annotated, and that is normal. A component that
   takes no props needs no types, and TypeScript works the rest out on its
   own.

   The interesting part is what happens when you get something WRONG in
   here. Try the four experiments at the bottom.
   ========================================================================== */

const App = () => {
  // No annotation needed anywhere in this file. TypeScript reads the
  // 'Buy now' and concludes, on its own, that label is a string and will
  // always be a string. Inference does most of the work in a React app,
  // which is why typed React has far fewer annotations in it than people
  // expect to see.
  const label = 'Buy now'

  const handleBuy = () => {
    console.log('CLICK!')
  }

  return (
    <div className="mx-auto max-w-xl p-8 flex flex-col gap-3 items-start">
      <h1 className="text-3xl mb-2">Button, in TypeScript</h1>

      {/* variant is optional, so leaving it off is legal and the default
          in Button.tsx fills in 'primary' */}
      <Button onClick={handleBuy}>
        <GoBell />
        {label}
      </Button>

      <Button variant="secondary" rounded>
        Secondary
      </Button>

      <Button variant="danger" onClick={() => console.log('DELETE')}>
        <GoTrash />
        Delete
      </Button>

      <Button variant="warning" outline rounded>
        Are you sure?
      </Button>

      <Button variant="success" outline>
        Success
      </Button>

      {/* disabled is not a prop we declared. It works because our
          interface extends the real button's props. */}
      <Button variant="secondary" disabled>
        Disabled
      </Button>

      {/* ----------------------------------------------------------------
          FOUR THINGS TO TRY. Uncomment one at a time and read the error
          BEFORE you fix it. None of these would have been caught in Week 4.

          1. A colour that does not exist:
             <Button variant="purple">Nope</Button>

          2. A typo in a prop name:
             <Button varient="danger">Nope</Button>

          3. A button with no label at all:
             <Button />

          4. A handler that is not a function:
             <Button onClick="handleBuy">Nope</Button>

          5. Inference, with no types written at all. Change label above
             to the number 7, then change {label} to {label.toUpperCase()}.
             The error is about numbers not having toUpperCase, which is
             the actual problem, and nobody ever told TypeScript what
             label was.
          ---------------------------------------------------------------- */}
    </div>
  )
}

export default App
```

</details>

---

<a id="step-7"></a>

## Step 7: Break it on purpose

Nothing to save. Make each change, read the error, undo it. The experiments are also listed in a comment at the bottom of `App.tsx` so you have them later.

**1. A colour that does not exist.** `<Button variant="purple">`

```
Type '"purple"' is not assignable to type 'Variant | undefined'.
```

**2. A typo in a prop name.** `<Button varient="danger">`

```
Property 'varient' does not exist on type
'IntrinsicAttributes & ButtonProps'. Did you mean 'variant'?
```

**3. A button with no label.** `<Button variant="success" />`

```
Property 'children' is missing in type '{ variant: "success"; }'
but required in type 'ButtonProps'.
```

**4. A handler that is not a function.** `<Button onClick="handleBuy">`

```
Type 'string' is not assignable to type
'MouseEventHandler<HTMLButtonElement>'.
```

**Four bugs, and the browser never ran.** Every one of them is a bug you have personally shipped this semester, and in Week 4 not one of them would have said anything.

**Checkpoint.** Paste the 'Did you mean' line from number two in the chat.

Then the other side of it. Change a prop's type to `any` and watch the errors vanish. **`any` means stop checking**, and it spreads: whatever touches it stops being checked too. It exists for escaping a corner, and every one you write is a hole in the thing you just built.

---

<a id="step-8"></a>

## Step 8: What today did not do

Two honest limits, and then the summary.

**TypeScript checked your code against itself, not against the world.** Props come from your own files, so it can check them completely, which is why a component is such a good place to start. The moment data arrives from a server, TypeScript is only ever reading a promise you made about a machine that has never heard of you. Checking real incoming data is a separate topic with separate tools.

**And it cost you something.** On one component, honestly, it is close to a wash: a few minutes of writing an interface against a few typos caught. The argument is not about today. It is about a project with four people on it and a year of history, where the interface is how the next person finds out what your component takes without reading it or asking you.

**Most of your final projects do not need this.** Saying so is not undermining the lesson. A tool you know when *not* to use is a tool you actually understand.

**The whole language surface of today**, and it really is all of it: `interface`, `?`, `|`, and one colon in a function signature. [ClassC.md](ClassC.md) converts an entire Redux app and adds exactly two more things to that list.

---

<a id="step-9"></a>

## Step 9: Exercise: a second component, your turn

**Twenty minutes, and it is the homework if the time has gone.**

Build a `Badge` component in the same project, typed from the start:

- `children`, required
- `variant`, a union, your choice of values
- `size`, a union of `'sm' | 'md' | 'lg'`, optional, defaulting to `'md'`
- everything a real `<span>` accepts

Then use it wrong on purpose four times, the same four ways as step 7, and confirm each one is caught.

**Then the part worth the time.** Add an `icon` prop that is optional, and make this rule true: **if there is an icon, there must also be an `iconLabel` for screen readers.** An icon with no label should be an error. An icon with a label should be fine. Neither should be fine.

Two optional props cannot express that, for the same reason five booleans could not express 'only one colour' in step 4. The shape has to change.

You have not been shown the answer. Have a go, and if you get stuck, write down **why** the obvious version does not work. That sentence is worth more than the code.

---

**Where we landed:** one component, fully typed, shorter than the Week 4 version it replaces.

**The four pieces of syntax, and that really is all of them:**

- **`interface ButtonProps { ... }`** describes the shape of an object. Name it after the component and put it above the component.
- **`rounded?: boolean`** the question mark means optional. Without it the prop is required.
- **`'a' | 'b' | 'c'`** a union: one of exactly these values. The most useful thing in the language on day one.
- **`(props: ButtonProps)`** one colon, and everything below is checked.

**The three ideas, which outlast the syntax:**

- **Types describe data you already have.** We did not design anything new today. We wrote down what the component already accepted.
- **A better shape beats a better annotation.** Five booleans typed perfectly still allowed `primary danger`. One union made it impossible, and the runtime check could be deleted rather than fixed.
- **It checks your code, not the world.** Props come from your own files, so TypeScript can check them completely. Data from a server is a different problem and a different tool.

**Homework:** see [HW.md](HW.md).

**Want more?** [ClassC.md](ClassC.md) converts the entire todo list, Redux and thunks included. Everything in it is built from today's four pieces plus two more.
