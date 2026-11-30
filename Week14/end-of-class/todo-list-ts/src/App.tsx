import {useEffect} from 'react'
import {useAppSelector, useAppDispatch} from './hooks'
import TodoCreate from './components/TodoCreate'
import TodoList from './components/TodoList'
import {
  fetchTodos,
  selectTodos,
  selectIsLoading,
  selectError,
  selectTodoCount,
} from './features/todosSlice'

const App = () => {
  const dispatch = useAppDispatch()
  const todos = useAppSelector(selectTodos)
  const isLoading = useAppSelector(selectIsLoading)
  const error = useAppSelector(selectError)
  const count = useAppSelector(selectTodoCount)

  // Compare this with last class. No try, no catch, no api import, and no
  // decision about which action to dispatch. Say what you want to happen.
  useEffect(() => {
    dispatch(fetchTodos())
  }, [dispatch])

  return (
    <div className="max-w-xl mx-auto p-8">
      <h1 className="text-3xl font-bold mb-6">Todo List</h1>
      <TodoCreate />

      {isLoading && <p className="text-gray-500">Loading your todos...</p>}

      {error && <p className="rounded bg-red-50 p-3 text-red-700">{error}</p>}

      {!isLoading && !error && todos.length === 0 ? (
        <p className="text-gray-500">Nothing yet. Add something above.</p>
      ) : (
        <TodoList />
      )}

      <p className="mt-6 text-sm text-gray-500">
        {count} {count === 1 ? 'thing' : 'things'} to do
      </p>
    </div>
  )
}

export default App
