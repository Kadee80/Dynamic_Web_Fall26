import {useState} from 'react'
import {useAppDispatch} from '../hooks'
import TodoEdit from './TodoEdit'
import type {Todo} from '../types'
import {removeTodo, editTodo} from '../features/todosSlice'

interface TodoItemProps {
  todo: Todo
}

const TodoItem = (props: TodoItemProps) => {
  const {todo} = props
  const dispatch = useAppDispatch()
  const [showEdit, setShowEdit] = useState(false)

  const handleDelete = () => {
    dispatch(removeTodo(todo.id))
  }

  const handleEditClick = () => {
    setShowEdit(!showEdit)
  }

  // This used to take (id, newTitle) and never use the id, because the
  // whole todo is already right here. TypeScript pointed that out, so the
  // row below is one argument shorter than it was this morning.
  const handleSubmit = (newTitle: string) => {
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
