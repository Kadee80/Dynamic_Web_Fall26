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
