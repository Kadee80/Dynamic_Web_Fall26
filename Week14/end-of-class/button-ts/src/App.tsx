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
