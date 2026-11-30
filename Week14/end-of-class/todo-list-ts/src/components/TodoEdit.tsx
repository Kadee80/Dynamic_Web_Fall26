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
