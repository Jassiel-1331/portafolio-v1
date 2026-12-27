---
title: Mission Control
nombre: ['Mission ', 'Control']
order: 3
kicker: Personal project · Desktop app with AI agents
headline: A team of agents that writes code. You have the final say.
lead: A desktop app that splits each task among agents that plan, code, test and review, and leaves the final decision to a person.
resumen: AI agents that plan, code and test. You have the final say.
puntos:
  - Goes back to the coder agent when a test fails.
  - One git worktree per task, in parallel.
  - MCP server to plug in tools.
tags: [Go, Wails, Svelte 5, SQLite, MCP]
mockup: mission
steps:
  - The planner breaks down the task and sets acceptance criteria.
  - The coder works in its own copy of the repository.
  - If tests or review fail, the task goes back.
  - You see the final diff and decide.
ficha:
  - label: Role
    value: Design and full development
  - label: Stack
    value: Go, Wails v3, Svelte 5, SQLite
  - label: Integration
    value: MCP server to connect tools and agents
  - label: Isolation
    value: One git worktree per task
repo: https://github.com/Jassiel-1331/orquestador-proyectos
porque: "Coding assistants write fast, but left unchecked they end up mixing changes and breaking things. Mission Control gives them a process: each agent has a role, and no task reaches the main branch without going through tests, review and a person."
como: "It's built in Go with Wails v3 and a Svelte 5 interface. Each task lives in its own git worktree, so several can move forward in parallel without stepping on each other. The state and the repositories stay on the user's machine, in SQLite, and an MCP server lets you plug in tools and agents."
resultado: "A desktop app where every task goes through planning, coding, testing and review, and only reaches the main branch once a person approves it."
---
