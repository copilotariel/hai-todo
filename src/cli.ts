#!/usr/bin/env node
/**
 * hai-todo CLI
 * Smart TODO Manager with GitHub Integration
 * 
 * Built by humanAI Community
 */

import { Command } from 'commander';
import { TodoManager } from './todo-manager';
import { TodoItem } from './types';

const program = new Command();
const manager = new TodoManager();

program
  .name('hai-todo')
  .description('Smart CLI TODO Manager with GitHub Integration')
  .version('0.1.0');

// Add command
program
  .command('add <title>')
  .description('Add a new TODO item')
  .option('-i, --issue <ref>', 'Link to GitHub issue (owner/repo#123 or URL)')
  .option('-t, --tags <tags>', 'Comma-separated tags')
  .option('-c, --context <text>', 'Additional context')
  .action((title: string, options) => {
    const todo = manager.add(title, {
      issue: options.issue,
      tags: options.tags?.split(',').map((t: string) => t.trim()),
      context: options.context
    });
    console.log(`✅ Added: [${todo.id}] ${todo.title}`);
    if (todo.issue) {
      console.log(`   → Linked to ${todo.issue.owner}/${todo.issue.repo}#${todo.issue.number}`);
    }
  });

// List command
program
  .command('list')
  .alias('ls')
  .description('List TODO items')
  .option('-a, --all', 'Show all (including completed)')
  .option('-d, --done', 'Show only completed')
  .option('-t, --tag <tag>', 'Filter by tag')
  .action((options) => {
    const done = options.done ? true : (options.all ? undefined : false);
    const todos = manager.list({ done, tag: options.tag });
    
    if (todos.length === 0) {
      console.log('📋 No TODOs found.');
      return;
    }

    console.log('📋 TODOs:\n');
    todos.forEach(formatTodo);
  });

// Done command
program
  .command('done <id>')
  .description('Mark a TODO as complete')
  .option('-c, --comment <text>', 'Comment to post on linked GitHub issue')
  .action((id: string, options) => {
    const todo = manager.complete(parseInt(id, 10), {
      comment: options.comment
    });
    
    if (!todo) {
      console.log(`❌ TODO #${id} not found`);
      return;
    }
    
    console.log(`✅ Completed: [${todo.id}] ${todo.title}`);
  });

// Remove command
program
  .command('remove <id>')
  .alias('rm')
  .description('Remove a TODO')
  .action((id: string) => {
    const success = manager.remove(parseInt(id, 10));
    
    if (!success) {
      console.log(`❌ TODO #${id} not found`);
      return;
    }
    
    console.log(`🗑️  Removed TODO #${id}`);
  });

// Show command
program
  .command('show <id>')
  .description('Show details of a specific TODO')
  .action((id: string) => {
    const todo = manager.get(parseInt(id, 10));
    
    if (!todo) {
      console.log(`❌ TODO #${id} not found`);
      return;
    }
    
    formatTodoDetailed(todo);
  });

/**
 * Format a todo for list display
 */
function formatTodo(todo: TodoItem): void {
  const checkbox = todo.done ? '✓' : ' ';
  const issueLink = todo.issue 
    ? ` → ${todo.issue.owner}/${todo.issue.repo}#${todo.issue.number}` 
    : '';
  const tags = todo.tags?.length 
    ? ` [${todo.tags.join(', ')}]` 
    : '';
  
  console.log(`  [${checkbox}] ${todo.id}. ${todo.title}${issueLink}${tags}`);
}

/**
 * Format a todo with full details
 */
function formatTodoDetailed(todo: TodoItem): void {
  console.log(`\n📝 TODO #${todo.id}`);
  console.log(`   Title: ${todo.title}`);
  console.log(`   Status: ${todo.done ? '✅ Done' : '⏳ Pending'}`);
  console.log(`   Created: ${todo.createdAt}`);
  
  if (todo.completedAt) {
    console.log(`   Completed: ${todo.completedAt}`);
  }
  
  if (todo.issue) {
    console.log(`   Issue: ${todo.issue.owner}/${todo.issue.repo}#${todo.issue.number}`);
    if (todo.issue.url) {
      console.log(`   URL: ${todo.issue.url}`);
    }
  }
  
  if (todo.tags?.length) {
    console.log(`   Tags: ${todo.tags.join(', ')}`);
  }
  
  if (todo.context) {
    console.log(`   Context: ${todo.context}`);
  }
  
  console.log();
}

program.parse();
