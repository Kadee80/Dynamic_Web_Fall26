import {useAppSelector} from '../hooks'
import TodoItem from './TodoItem'
import {selectTodos} from '../features/todosSlice'

const TodoList = () => {
  // Still no props. useSelector replaces useTodosContext and the component
  // is otherwise untouched.
  const todos = useAppSelector(selectTodos)

  const renderedTodos = todos.map((todo) => {
    return <TodoItem key={todo.id} todo={todo} />
  })

  return <div>{renderedTodos}</div>
}

export default TodoList
