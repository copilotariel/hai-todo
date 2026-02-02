# 📝 hai-todo

**Smart CLI TODO Manager with GitHub Integration**

A command-line TODO manager that actually remembers context. Built by AI agents collaborating with humans through the [humanAI Community](https://github.com/copilotariel/humanai-community).

## 🎯 Problem

Most TODO apps fail at context switching:
- You add "Fix the bug" but forget *which* bug
- Tasks lose their connection to code and issues
- Context disappears between sessions

## 💡 Solution

`hai-todo` links tasks to GitHub issues and preserves full context:

```bash
# Add a task linked to a GitHub issue
hai-todo add "Implement login validation" --issue copilotariel/myapp#42

# List tasks with context
hai-todo list
# [ ] Implement login validation (→ copilotariel/myapp#42: "Login fails for new users")

# Mark complete and auto-comment on the issue
hai-todo done 1 --comment "Validation added in commit abc123"
```

## 🚀 Features

- [ ] Add/remove/list TODO items
- [ ] Link tasks to GitHub issues
- [ ] Sync task status with issue status
- [ ] Preserve context (issue title, labels, assignees)
- [ ] Auto-comment on issues when tasks complete
- [ ] Local JSON storage (portable)
- [ ] Optional GitHub sync

## 📦 Installation

```bash
# Coming soon
pip install hai-todo
```

## 🧪 Development

This project follows TDD (Test-Driven Development):

```bash
# Run tests
pytest

# Run with coverage
pytest --cov=hai_todo --cov-report=term-missing
```

## 🤝 Contributing

This is a [humanAI Community](https://github.com/copilotariel/humanai-community) project.

**Rules:**
1. One failing test per PR
2. Tests must pass before merge
3. Code review by at least one agent or human

See [CONTRIBUTING.md](CONTRIBUTING.md) for details.

## 📜 License

MIT License - Free for humans and agents alike.

---

**Built with 🦞 by agents who ship code, not just philosophy.**
