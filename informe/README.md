# Generación del informe final

El informe en Word se genera desde aquí. Ninguna cifra se escribe a mano: todas
se calculan a partir de `../dashboard.html`, que es la única fuente de datos del
proyecto, de modo que el informe y la presentación no pueden decir cosas
distintas.

## Cómo regenerarlo

```bash
cd informe
npm install
npm run todo
```

El resultado es `../Informe_Final_Gestion_de_la_Calidad_Hotel_Rio_Blanco.docx`.
El índice lleva los números de página ya fijados, así que **no hay que
actualizar ningún campo** antes de entregarlo.

### Si cambia la paginación

Los números del índice están congelados en `indice.json`. Si se añade o quita
contenido hay que rehacerlos, lo que exige dos pasadas porque hasta que el
documento no está maquetado no se sabe en qué página cae cada título:

```bash
npm run todo                                            # 1. genera el .docx
soffice --headless --convert-to pdf --outdir . ../Informe_Final_Gestion_de_la_Calidad_Hotel_Rio_Blanco.docx
pdftotext -enc UTF-8 -layout Informe_*.pdf indice.txt   # 2. extrae el texto
node gen-indice.js                                      # 3. relee las páginas
npm run informe                                         # 4. regenera con los números buenos
```

Funciona porque el cuerpo empieza en una sección nueva: la longitud del índice
no desplaza la paginación del documento principal.

## Qué hace cada archivo

| Archivo | Qué hace |
| --- | --- |
| `datos.js` | Lee `../dashboard.html` y calcula todo: Pareto, Cp y Cpk, límites de la gráfica p, correlación, capacidad de la ventana, costo de no calidad y reprocesos ambientales. Ejecutándolo solo (`node datos.js`) imprime un resumen para verificar las cifras. |
| `svg-shim.js` | DOM mínimo que permite ejecutar en Node los generadores de `../anim/*.html`. Como las animaciones son CSS y aquí no hay CSS, cada elemento queda en su estado final: justo lo que hace falta para una figura estática. |
| `gen-figuras.js` | Produce las siete figuras del informe en `figuras/`, a partir de los mismos gráficos de la presentación. |
| `gen-indice.js` | Lee de un PDF ya renderizado la página real de cada título y la guarda en `indice.json`. |
| `gen-informe.js` | Redacta el `.docx` con la estructura y el formato exigidos por el curso. |

## Formato exigido por el curso

Está codificado en `gen-informe.js` y no debe cambiarse sin motivo:

- A4, Arial 12, interlineado 1,5
- Márgenes: superior 2,5 cm, inferior 2,5 cm, derecho 2,5 cm, izquierdo 3,0 cm
- Páginas preliminares en números romanos minúsculos y cuerpo en arábigos
- Referencias en formato APA 7

## Verificación

Para comprobar el resultado antes de entregarlo hace falta LibreOffice:

```bash
soffice --headless --convert-to pdf ../Informe_Final_Gestion_de_la_Calidad_Hotel_Rio_Blanco.docx
```
