---
title: Panamá Económico
order: 4
kicker: Proyecto académico · Datos, ML y RAG
headline: De datos públicos dispersos a respuestas con fuente.
lead: Un flujo completo de datos sobre la economía de Panamá, desde la extracción hasta un asistente que responde citando la fuente.
resumen: Flujo completo de datos públicos de Panamá, desde la extracción hasta un asistente que responde citando la fuente.
puntos:
  - Scrapers de INEC y Banco Mundial que alimentan un modelo estrella.
  - Modelos de ML y un tablero de Power BI con 36 visuales.
  - Asistente RAG local con Ollama que cita la tabla de origen.
tags: [Python, ML, Power BI, RAG, Ollama]
mockup: datos
steps:
  - Extrae datos de INEC y del Banco Mundial con scrapers.
  - Los ordena en un modelo estrella.
  - Entrena modelos y publica un tablero en Power BI.
  - Responde preguntas con RAG local sobre Ollama.
ficha:
  - label: Rol
    value: Ingeniería de datos y modelos
  - label: Fuentes
    value: INEC y Banco Mundial
  - label: Análisis
    value: Modelo estrella, ML y un tablero de 36 visuales en Power BI
  - label: Asistente
    value: RAG con Ollama, en local
repo: https://github.com/Jassiel-1331/semestral-topicos-especiales
---

## El reto

Los datos económicos de Panamá existen, pero repartidos en hojas y portales con formatos distintos. El proyecto los junta en un solo modelo y los vuelve consultables.

## Resultado

Un tablero para explorar y un asistente que responde en lenguaje natural, siempre indicando de qué tabla sale cada dato.
