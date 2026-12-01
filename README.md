# Calidad en la preparación de habitaciones · Hotel Río Blanco

Presentación final del curso **Gestión de la Calidad** (Ingeniería Industrial, UPAO).

Autores: Alarcón Chávez, Jopse · Olivos Reyes, Jhon
Docente: Jimmy Nicola

## Contenido

| Archivo | Qué es |
| --- | --- |
| **`exposicion.html`** | **El mazo que se expone.** 17 diapositivas: cubre todo el trabajo —diagnóstico, propuesta e impacto— de forma condensada. Flechas para avanzar, `F` pantalla completa, `S` notas del expositor |
| `Informe_Final_...docx` / `.pdf` | **El entregable.** Informe técnico de 33 páginas con las 14 secciones que pide el curso |
| `index.html` | Presentación completa, 24 diapositivas. Es el registro del trabajo y la fuente de la que se extraen las demás; no es la que se expone |
| `exposicion-2.html` | Mazo centrado solo en la solución y el impacto. Se preparó cuando la exposición iba a dividirse en dos partes; **ya no se usa** |
| `dashboard.html` | Dashboard interactivo: filtra por tipo de día o con un clic en la gráfica p |
| `flujograma.html` | Flujograma animado del proceso actual y del propuesto |
| `anim/` | Gráficos animados que usan las presentaciones |
| `gen-exposicion.js` | Genera `exposicion.html` extrayendo diapositivas de `index.html`. La lista `MAZO` define qué entra y en qué orden |
| `informe/` | Genera el informe en Word desde los datos del repositorio |
| `lib/` | reveal.js 5.1.0 y d3 7.9.0, incluidos para que funcione sin conexión |

## Cómo verlo

- **Para exponer:**
  https://protocol-pixel.github.io/calidad-hotel-rio-blanco/exposicion.html
- **Presentación completa:**
  https://protocol-pixel.github.io/calidad-hotel-rio-blanco/
  (GitHub Pages, rama `main`, carpeta raíz).
- **Sin internet:** descarga el repositorio y abre el `.html` que quieras. reveal.js y d3
  están incluidos, pero las tipografías (Fraunces y DM Sans) se cargan de
  Google Fonts: sin conexión la presentación funciona igual, con la tipografía
  del sistema.

Estudio de campo realizado en el Hotel Río Blanco (Piura) del 1 al 14 de
septiembre de 2026, sobre las 161 habitaciones que cambiaron de huésped en ese
periodo. Todos los datos del informe y de las presentaciones proceden de ese
registro censal.
