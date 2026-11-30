import {useState} from 'react'
import {useDispatch} from 'react-redux'
import TodoEdit from './TodoEdit'
import {removeTodo, editTodo} from '../features/todosSlice'

const TodoItem = (props) => {
  const {todo} = props
  const dispatch = useDispatch()
  const [showEdit, setShowEdit] = useState(false)

  const handleDelete = () => {
    dispatch(removeTodo(todo.id))
  }

  const handleEditClick = () => {
    setShowEdit(!showEdit)
  }

  const handleSubmit = (id, newTitle) => {
    // one argument only. Everything the thunk needs goes in one value.
    dispatch(editTodo({...todo, title: newTitle}))
    setShowEdit(false)
  }

  if (showEdit) {
    return <TodoEdit todo={todo} onSubmit={handleSubmit} />
  }

  return (
    <div className="flex items-center justify-between border-b border-gray-200 py-3">
      <span>{todo.title}</span>
      <div className="flex gap-3 text-sm">
        <button onClick={handleEditClick} className="text-blue-700">
          edit
        </button>
        <button onClick={handleDelete} className="text-red-600">
          delete
        </button>
      </div>
    </div>
  )
}

export default TodoItem
