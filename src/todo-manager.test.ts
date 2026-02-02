import { TodoManager } from './todo-manager';
import { TodoItem, TodoState } from './types';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';

describe('TodoManager', () => {
  let manager: TodoManager;
  let testDir: string;
  let testFile: string;

  beforeEach(() => {
    // Create a temp directory for each test
    testDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hai-todo-test-'));
    testFile = path.join(testDir, 'todos.json');
    manager = new TodoManager(testFile);
  });

  afterEach(() => {
    // Cleanup
    if (fs.existsSync(testFile)) {
      fs.unlinkSync(testFile);
    }
    fs.rmdirSync(testDir);
  });

  describe('add', () => {
    it('should add a new todo item', () => {
      const todo = manager.add('Buy milk');
      
      expect(todo.id).toBe(1);
      expect(todo.title).toBe('Buy milk');
      expect(todo.done).toBe(false);
      expect(todo.createdAt).toBeDefined();
    });

    it('should increment IDs for multiple todos', () => {
      const todo1 = manager.add('First task');
      const todo2 = manager.add('Second task');
      const todo3 = manager.add('Third task');
      
      expect(todo1.id).toBe(1);
      expect(todo2.id).toBe(2);
      expect(todo3.id).toBe(3);
    });

    it('should parse GitHub issue reference', () => {
      const todo = manager.add('Fix the bug', { 
        issue: 'copilotariel/hai-todo#42' 
      });
      
      expect(todo.issue).toBeDefined();
      expect(todo.issue?.owner).toBe('copilotariel');
      expect(todo.issue?.repo).toBe('hai-todo');
      expect(todo.issue?.number).toBe(42);
    });

    it('should store tags', () => {
      const todo = manager.add('Important task', { 
        tags: ['urgent', 'bug'] 
      });
      
      expect(todo.tags).toEqual(['urgent', 'bug']);
    });

    it('should store context', () => {
      const todo = manager.add('Refactor module', { 
        context: 'The auth module needs cleanup before adding OAuth' 
      });
      
      expect(todo.context).toBe('The auth module needs cleanup before adding OAuth');
    });
  });

  describe('list', () => {
    it('should return empty array when no todos', () => {
      const todos = manager.list();
      expect(todos).toEqual([]);
    });

    it('should return all todos', () => {
      manager.add('Task 1');
      manager.add('Task 2');
      
      const todos = manager.list();
      expect(todos).toHaveLength(2);
    });

    it('should filter by done status', () => {
      manager.add('Task 1');
      const todo2 = manager.add('Task 2');
      manager.add('Task 3');
      manager.complete(todo2.id);
      
      const pending = manager.list({ done: false });
      const completed = manager.list({ done: true });
      
      expect(pending).toHaveLength(2);
      expect(completed).toHaveLength(1);
      expect(completed[0].title).toBe('Task 2');
    });

    it('should filter by tag', () => {
      manager.add('Task 1', { tags: ['bug'] });
      manager.add('Task 2', { tags: ['feature'] });
      manager.add('Task 3', { tags: ['bug', 'urgent'] });
      
      const bugs = manager.list({ tag: 'bug' });
      expect(bugs).toHaveLength(2);
    });
  });

  describe('complete', () => {
    it('should mark a todo as done', () => {
      const todo = manager.add('Task to complete');
      const completed = manager.complete(todo.id);
      
      expect(completed?.done).toBe(true);
      expect(completed?.completedAt).toBeDefined();
    });

    it('should return undefined for non-existent id', () => {
      const result = manager.complete(999);
      expect(result).toBeUndefined();
    });
  });

  describe('remove', () => {
    it('should remove a todo by id', () => {
      const todo = manager.add('Task to remove');
      const removed = manager.remove(todo.id);
      
      expect(removed).toBe(true);
      expect(manager.list()).toHaveLength(0);
    });

    it('should return false for non-existent id', () => {
      const result = manager.remove(999);
      expect(result).toBe(false);
    });
  });

  describe('get', () => {
    it('should get a specific todo by id', () => {
      manager.add('Task 1');
      const todo2 = manager.add('Task 2');
      
      const found = manager.get(todo2.id);
      expect(found?.title).toBe('Task 2');
    });

    it('should return undefined for non-existent id', () => {
      const result = manager.get(999);
      expect(result).toBeUndefined();
    });
  });

  describe('persistence', () => {
    it('should persist todos to file', () => {
      manager.add('Persistent task');
      
      // Create a new manager with the same file
      const manager2 = new TodoManager(testFile);
      const todos = manager2.list();
      
      expect(todos).toHaveLength(1);
      expect(todos[0].title).toBe('Persistent task');
    });

    it('should maintain ID sequence after reload', () => {
      manager.add('Task 1');
      manager.add('Task 2');
      
      const manager2 = new TodoManager(testFile);
      const todo3 = manager2.add('Task 3');
      
      expect(todo3.id).toBe(3);
    });
  });

  describe('issue reference parsing', () => {
    it('should parse full issue reference', () => {
      const todo = manager.add('Fix', { issue: 'owner/repo#123' });
      expect(todo.issue).toEqual({
        owner: 'owner',
        repo: 'repo',
        number: 123
      });
    });

    it('should handle invalid issue reference gracefully', () => {
      const todo = manager.add('Fix', { issue: 'invalid' });
      expect(todo.issue).toBeUndefined();
    });

    it('should handle GitHub URL format', () => {
      const todo = manager.add('Fix', { 
        issue: 'https://github.com/owner/repo/issues/456' 
      });
      expect(todo.issue).toEqual({
        owner: 'owner',
        repo: 'repo',
        number: 456,
        url: 'https://github.com/owner/repo/issues/456'
      });
    });
  });
});
