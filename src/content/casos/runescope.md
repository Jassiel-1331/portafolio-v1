---
title: Runescope
nombre: ['Rune', 'scope']
order: 1
kicker: Proyecto propio · Observabilidad
headline: Pegas un repositorio. Runescope te muestra cómo vive.
lead: Una plataforma que toma cualquier repositorio, lo levanta aislado y dibuja cómo se comunican sus partes, sin tocar su código.
resumen: Levanta cualquier repositorio aislado y dibuja cómo se comunican sus servicios.
puntos:
  - Arquitectura hexagonal en NestJS con worker BullMQ.
  - Construye repos sin Dockerfile con Railpack.
  - Observa tráfico real con eBPF y pruebas k6.
tags: [Next.js, NestJS, BullMQ, PostgreSQL, Docker, eBPF]
mockup: runescope
steps:
  - Importa el repositorio con una GitHub App.
  - Lo construye, aunque no traiga Dockerfile.
  - Lo levanta aislado, cada componente en su contenedor.
  - Observa con eBPF las llamadas reales entre componentes.
ficha:
  - label: Rol
    value: Diseño, arquitectura y desarrollo completo
  - label: Stack
    value: Next.js, NestJS, BullMQ, Redis, PostgreSQL con Drizzle, Docker
  - label: Observación
    value: eBPF con Beyla, sin instrumentar la aplicación
  - label: Forma de trabajo
    value: 8 decisiones de arquitectura documentadas (ADR)
decisiones:
  - n: '0003'
    title: Contenedores Docker para aislar cada Lab
    contexto: Cada Lab ejecuta código de otra persona. Evalué contenedores, una máquina virtual por Lab y microVM con Firecracker.
    decision: Docker, con una red propia por Lab y límites por contenedor de 512 MB de memoria, 1 CPU y 256 procesos, sin escalar privilegios.
    costo: Menos aislamiento que una máquina virtual, compensado con límites estrictos.
  - n: '0005'
    title: Ver el tráfico con eBPF, sin tocar la aplicación
    contexto: OpenTelemetry obliga a configurar cada tecnología y a cambiar cada repositorio.
    decision: Observar desde el kernel. El repositorio solo tiene que poder desplegarse.
    costo: Un agente con privilegios por máquina y cerca de 1 GB de RAM para la telemetría.
  - n: '0007'
    title: Levantar repositorios sin Dockerfile
    contexto: De cinco repositorios de prueba (NestJS, Angular, FastAPI, Gin y Spring Petclinic), ninguno tenía Dockerfile.
    decision: Usar el Dockerfile si existe y, si no, Railpack con versión fijada.
    costo: La preparación necesita salir a internet para resolver versiones.
nota: Repositorio privado. Puedo mostrarlo en una entrevista.
porque: "Entender un sistema ajeno toma días: leer el código, adivinar qué servicio llama a cuál y montar el entorno a mano. Runescope reduce eso a pegar la URL del repositorio."
como: "La web está hecha en Next.js. La API sigue arquitectura hexagonal en NestJS, de modo que el dominio no depende de Docker, de la base de datos ni de GitHub. Las tareas largas (clonar, construir, levantar) las procesa un worker con BullMQ sobre Redis, y el estado vive en PostgreSQL con Drizzle. Cada decisión importante quedó documentada en un ADR."
resultado: "A partir de la URL de un repositorio, la plataforma entrega el entorno levantado y el mapa de cómo se comunican sus partes. Cada Lab puede someterse a una rampa de usuarios virtuales con k6, y el resultado se cruza con el mapa para ver qué llamada se degrada primero."
---
