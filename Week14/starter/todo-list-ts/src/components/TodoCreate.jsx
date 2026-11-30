import {useState} from 'react'
import {useSelector, useDispatch} from 'react-redux'
import {addTodo, selectIsSaving} from '../features/todosSlice'

const TodoCreate = () => {
  const dispatch = useDispatch()
  const isSaving = useSelector(selectIsSaving)
  const [title, setTitle] = useState('')

  const handleChange = (event) => {
    setTitle(event.target.value)
  }

  const handleSubmit = (event) => {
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
