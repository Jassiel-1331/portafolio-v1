---
title: Mission Control
order: 2
kicker: Proyecto propio · Agentes de IA
headline: Un equipo de agentes que programa. La última palabra es tuya.
lead: Una app de escritorio que reparte cada tarea entre agentes que planifican, programan, prueban y revisan, y deja la decisión final a una persona.
resumen: App de escritorio que reparte cada tarea entre agentes de IA con papeles fijos y deja la decisión final a una persona.
puntos:
  - Flujo planificador, programador, pruebas y revisor, con vuelta atrás si algo falla.
  - Cada tarea corre en su propio git worktree para avanzar en paralelo sin conflictos.
  - Servidor MCP para conectar herramientas y agentes.
tags: [Go, Wails, Svelte 5, SQLite, MCP]
mockup: mission
steps:
  - El planificador divide la tarea y fija criterios de aceptación.
  - El programador trabaja en su propia copia del repositorio.
  - Si las pruebas o la revisión fallan, la tarea vuelve atrás.
  - Tú ves el diff final y decides.
ficha:
  - label: Rol
    value: Diseño y desarrollo completo
  - label: Stack
    value: Go, Wails v3, Svelte 5, SQLite
  - label: Integración
    value: Servidor MCP para conectar herramientas y agentes
  - label: Aislamiento
    value: Un git worktree por tarea
repo: https://github.com/Jassiel-1331/orquestador-proyectos
---

## Por qué existe

Los asistentes de código escriben rápido, pero sin control terminan mezclando cambios y rompiendo cosas. Mission Control les pone un proceso: cada agente tiene un papel y ninguna tarea llega a la rama principal sin pasar por pruebas, revisión y una persona.

## Decisiones clave

Cada tarea vive en su propio git worktree, así varias pueden avanzar en paralelo sin pisarse. La app es nativa con Wails, para que el estado y los repositorios se queden en la máquina de quien la usa, en SQLite.
