import axios from 'axios'
import type {Todo} from './types'

// Same four functions as always. The only new thing is that each one now
// says what it takes and what it gives back.
const BASE = 'http://localhost:3001'

export const fetchTodos = async (): Promise<Todo[]> => {
  // axios.get<Todo[]> tells axios what to expect. It does NOT check: the
  // server could send anything and this would still compile. It is a
  // promise you are making to yourself about data you do not control.
  const response = await axios.get<Todo[]>(`${BASE}/todos`)
  return response.data
}

export const createTodo = async (title: string): Promise<Todo> => {
  const response = await axios.post<Todo>(`${BASE}/todos`, {title})
  return response.data
}

// Promise<void>: it finishes, and it gives you nothing.
export const deleteTodo = async (id: number): Promise<void> => {
  await axios.delete(`${BASE}/todos/${id}`)
}

export const updateTodo = async (todo: Todo): Promise<Todo> => {
  const response = await axios.put<Todo>(`${BASE}/todos/${todo.id}`, todo)
  return response.data
}
