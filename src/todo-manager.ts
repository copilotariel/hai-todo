import * as fs from 'fs';
import * as path from 'path';
import { TodoItem, TodoState, AddTodoOptions, CompleteTodoOptions } from './types';

/**
 * TodoManager - Core class for managing TODO items
 * 
 * Handles CRUD operations and persistence to JSON file.
 * Supports linking tasks to GitHub issues.
 */
export class TodoManager {
  private state: TodoState;
  private filePath: string;

  constructor(filePath?: string) {
    this.filePath = filePath || path.join(process.cwd(), '.hai-todo.json');
    this.state = this.load();
  }

  /**
   * Load state from file or create new state
   */
  private load(): TodoState {
    if (fs.existsSync(this.filePath)) {
      try {
        const data = fs.readFileSync(this.filePath, 'utf-8');
        return JSON.parse(data);
      } catch {
        // If file is corrupted, start fresh
      }
    }
    
    return {
      version: 1,
      todos: [],
      lastId: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
  }

  /**
   * Save state to file
   */
  private save(): void {
    this.state.updatedAt = new Date().toISOString();
    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(this.filePath, JSON.stringify(this.state, null, 2));
  }

  /**
   * Parse a GitHub issue reference
   * Supports formats:
   * - owner/repo#123
   * - https://github.com/owner/repo/issues/123
   */
  private parseIssueRef(ref: string): TodoItem['issue'] | undefined {
    // Try short format: owner/repo#123
    const shortMatch = ref.match(/^([^/]+)\/([^#]+)#(\d+)$/);
    if (shortMatch) {
      return {
        owner: shortMatch[1],
        repo: shortMatch[2],
        number: parseInt(shortMatch[3], 10)
      };
    }

    // Try URL format: https://github.com/owner/repo/issues/123
    const urlMatch = ref.match(/github\.com\/([^/]+)\/([^/]+)\/issues\/(\d+)/);
    if (urlMatch) {
      return {
        owner: urlMatch[1],
        repo: urlMatch[2],
        number: parseInt(urlMatch[3], 10),
        url: ref
      };
    }

    return undefined;
  }

  /**
   * Add a new TODO item
   */
  add(title: string, options: AddTodoOptions = {}): TodoItem {
    this.state.lastId++;
    
    const todo: TodoItem = {
      id: this.state.lastId,
      title,
      done: false,
      createdAt: new Date().toISOString()
    };

    if (options.issue) {
      const parsed = this.parseIssueRef(options.issue);
      if (parsed) {
        todo.issue = parsed;
      }
    }

    if (options.tags && options.tags.length > 0) {
      todo.tags = options.tags;
    }

    if (options.context) {
      todo.context = options.context;
    }

    this.state.todos.push(todo);
    this.save();
    
    return todo;
  }

  /**
   * List TODO items with optional filters
   */
  list(filters?: { done?: boolean; tag?: string }): TodoItem[] {
    let todos = [...this.state.todos];

    if (filters?.done !== undefined) {
      todos = todos.filter(t => t.done === filters.done);
    }

    if (filters?.tag) {
      todos = todos.filter(t => t.tags?.includes(filters.tag!));
    }

    return todos;
  }

  /**
   * Get a specific TODO by ID
   */
  get(id: number): TodoItem | undefined {
    return this.state.todos.find(t => t.id === id);
  }

  /**
   * Mark a TODO as complete
   */
  complete(id: number, options: CompleteTodoOptions = {}): TodoItem | undefined {
    const todo = this.state.todos.find(t => t.id === id);
    if (!todo) {
      return undefined;
    }

    todo.done = true;
    todo.completedAt = new Date().toISOString();
    this.save();

    // TODO: If options.comment and todo.issue, post comment to GitHub
    
    return todo;
  }

  /**
   * Remove a TODO by ID
   */
  remove(id: number): boolean {
    const index = this.state.todos.findIndex(t => t.id === id);
    if (index === -1) {
      return false;
    }

    this.state.todos.splice(index, 1);
    this.save();
    
    return true;
  }

  /**
   * Get the file path being used
   */
  getFilePath(): string {
    return this.filePath;
  }
}
