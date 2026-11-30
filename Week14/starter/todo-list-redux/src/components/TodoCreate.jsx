import {useState} from 'react'
import {useDispatch} from 'react-redux'
import {createTodo} from '../api'
import {todoAdded} from '../features/todosSlice'

const TodoCreate = () => {
  const dispatch = useDispatch()
  // The input's text is still local state, and that is still right. Nobody
  // else needs to know what you are halfway through typing.
  const [title, setTitle] = useState('')

  const handleChange = (event) => {
    setTitle(event.target.value)
  }

  // Two steps, in order: talk to the server, THEN tell the store. The
  // component is now doing both jobs.
  const handleSubmit = async (event) => {
    event.preventDefault()

    const newTodo = await createTodo(title)
    dispatch(todoAdded(newTodo))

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
      <button className="bg-blue-900 text-white px-5 py-2 rounded">Add</button>
    </form>
  )
}

export default TodoCreate
