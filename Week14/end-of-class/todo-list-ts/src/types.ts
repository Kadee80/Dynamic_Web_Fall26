// One place that says what a todo is. Everything else imports from here,
// so there is exactly one answer and the editor knows it everywhere.
export interface Todo {
  id: number
  title: string
}
