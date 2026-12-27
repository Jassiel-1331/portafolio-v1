---
title: Mission Control
nombre: ['Mission ', 'Control']
order: 3
kicker: Proyecto propio · App de escritorio con agentes de IA
headline: Un equipo de agentes que programa. La última palabra es tuya.
lead: Una app de escritorio que reparte cada tarea entre agentes que planifican, programan, prueban y revisan, y deja la decisión final a una persona.
resumen: Agentes de IA que planifican, programan y prueban. La última palabra es tuya.
puntos:
  - Vuelve al programador si una prueba falla.
  - Un git worktree por tarea, en paralelo.
  - Servidor MCP para conectar herramientas.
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
porque: "Los asistentes de código escriben rápido, pero sin control terminan mezclando cambios y rompiendo cosas. Mission Control les pone un proceso: cada agente tiene un papel y ninguna tarea llega a la rama principal sin pasar por pruebas, revisión y una persona."
como: "Está construida en Go con Wails v3 y una interfaz en Svelte 5. Cada tarea vive en su propio git worktree, así varias pueden avanzar en paralelo sin pisarse. El estado y los repositorios se quedan en la máquina de quien la usa, en SQLite, y un servidor MCP permite conectar herramientas y agentes."
resultado: "Una app de escritorio donde cada tarea pasa por planificación, programación, pruebas y revisión, y solo llega a la rama principal cuando una persona la aprueba."
---
