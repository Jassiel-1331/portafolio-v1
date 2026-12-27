---
title: Runescope
nombre: ['Rune', 'scope']
order: 1
kicker: Personal project · Observability
headline: Paste a repository. Runescope shows you how it runs.
lead: A platform that takes any repository, runs it in isolation and maps how its parts talk to each other, without touching its code.
resumen: Runs any repository in isolation and maps how its services communicate.
puntos:
  - Hexagonal architecture in NestJS with a BullMQ worker.
  - Builds repos without a Dockerfile using Railpack.
  - Observes real traffic with eBPF and k6 load tests.
tags: [Next.js, NestJS, BullMQ, PostgreSQL, Docker, eBPF]
mockup: runescope
steps:
  - Imports the repository through a GitHub App.
  - Builds it, even if it has no Dockerfile.
  - Runs it in isolation, each component in its own container.
  - Uses eBPF to observe the real calls between components.
ficha:
  - label: Role
    value: Design, architecture and full development
  - label: Stack
    value: Next.js, NestJS, BullMQ, Redis, PostgreSQL with Drizzle, Docker
  - label: Observability
    value: eBPF with Beyla, no application instrumentation
  - label: Way of working
    value: 8 documented architecture decisions (ADRs)
decisiones:
  - n: '0003'
    title: Docker containers to isolate each Lab
    contexto: Every Lab runs someone else's code. I evaluated containers, one virtual machine per Lab, and Firecracker microVMs.
    decision: Docker, with a dedicated network per Lab and per-container limits of 512 MB of memory, 1 CPU and 256 processes, with no privilege escalation.
    costo: Weaker isolation than a virtual machine, offset by strict limits.
  - n: '0005'
    title: Observe traffic with eBPF, without touching the application
    contexto: OpenTelemetry requires configuring every technology and changing every repository.
    decision: Observe from the kernel. The repository only needs to be deployable.
    costo: One privileged agent per machine and about 1 GB of RAM for telemetry.
  - n: '0007'
    title: Run repositories without a Dockerfile
    contexto: Out of five test repositories (NestJS, Angular, FastAPI, Gin and Spring Petclinic), none had a Dockerfile.
    decision: Use the Dockerfile when there is one, and otherwise Railpack with a pinned version.
    costo: The build step needs internet access to resolve versions.
nota: Private repository. I can walk you through it in an interview.
porque: "Understanding someone else's system takes days: reading the code, guessing which service calls which, and setting up the environment by hand. Runescope cuts that down to pasting the repository URL."
como: "The web app is built with Next.js. The API follows a hexagonal architecture in NestJS, so the domain doesn't depend on Docker, the database or GitHub. Long-running jobs (cloning, building, starting) are handled by a BullMQ worker on Redis, and state lives in PostgreSQL with Drizzle. Every important decision is documented in an ADR."
resultado: "From a repository URL, the platform delivers the running environment and a map of how its parts talk to each other. Each Lab can be put through a ramp of virtual users with k6, and the results are overlaid on the map to show which call degrades first."
---
