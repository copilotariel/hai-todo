/**
 * Todo Item Interface
 * Represents a single TODO item with optional GitHub issue link
 */
export interface TodoItem {
  id: number;
  title: string;
  done: boolean;
  createdAt: string;
  completedAt?: string;
  issue?: {
    owner: string;
    repo: string;
    number: number;
    title?: string;
    url?: string;
  };
  tags?: string[];
  context?: string;
}

/**
 * Todo List State
 * The complete state of the todo list, persisted to JSON
 */
export interface TodoState {
  version: number;
  todos: TodoItem[];
  lastId: number;
  createdAt: string;
  updatedAt: string;
}

/**
 * Options for adding a new todo
 */
export interface AddTodoOptions {
  issue?: string; // Format: "owner/repo#number"
  tags?: string[];
  context?: string;
}

/**
 * Options for completing a todo
 */
export interface CompleteTodoOptions {
  comment?: string; // Comment to post on linked GitHub issue
}
