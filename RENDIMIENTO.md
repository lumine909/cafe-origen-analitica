# Rendimiento del motor de analítica

## Alcance y método de medición

La tabla incluye todas las funciones exportadas por `src/analitica.js`; los alias instrumentados aparecen junto con la función a la que apuntan. También incluye los normalizadores privados usados por los reportes. Los tiempos generales son la mediana de siete ejecuciones después de calentamiento; las funciones por registro/normalizador se midieron en lotes de 10.000 llamadas. Los tiempos de clientes recurrentes proceden de una ejecución del script comparativo. Son orientativos, sujetos a variación por equipo, Node.js y recolección de memoria.

La complejidad espacial se refiere a memoria adicional, incluyendo las colecciones devueltas, y excluye el arreglo de entrada. `p`, `c`, `u` y `w` son la cantidad de productos, ciudades, clientes y semanas distintos; cada una puede crecer con `n`. `L` es la longitud del texto que se normaliza. Las complejidades de las funciones de ventas consideran acotada la longitud de los campos de texto; si `L` también varía, normalizar `n` nombres agrega `O(nL)` tiempo. La cadena puede ocupar `O(nL)` espacio al guardar nombres normalizados; la versión de una pasada solo necesita `O(L)` temporal.

| Función | Qué hace | Complejidad temporal | Complejidad espacial | Justificación | Medición con 10.000 ventas |
|---|---|---:|---:|---|---:|
| `valorVenta` | Calcula cantidad × precio de una venta. | `O(1)` por llamada | `O(1)` | Solo opera con dos números. | 0,322 ms por 10.000 llamadas |
| `valorVentas` | Suma el valor de todas las ventas. | `O(n)` | `O(1)` | Un recorrido y un acumulador numérico. | 0,097 ms |
| `totalVendido` | Calcula el total vendido. | `O(n)` | `O(1)` | Un recorrido y un acumulador numérico. | 0,091 ms |
| `unidadesVendidas` | Suma las unidades vendidas. | `O(n)` | `O(1)` | Un recorrido y un acumulador numérico. | 0,156 ms |
| `ventaMayor` | Encuentra la venta de mayor valor. | `O(n)` | `O(1)` | Un recorrido; conserva solo una referencia. | 0,109 ms |
| `ticketPromedio` | Divide el total vendido entre la cantidad de ventas. | `O(n)` | `O(1)` | Delega en `valorVentas`, que recorre la lista y usa un acumulador. | 0,017 ms |
| `ventasporCiudad` | Agrupa las ventas por ciudad. | `O(n)` | `O(n)` | Un recorrido; el resultado conserva referencias a todas las ventas. | 0,542 ms |
| `totalVendidoM` | Suma valores con `reduce`. | `O(n)` | `O(1)` | Un recorrido con acumulador numérico. | 0,111 ms |
| `unidadesVendidasM` | Suma unidades con `reduce`. | `O(n)` | `O(1)` | Un recorrido con acumulador numérico. | 0,105 ms |
| `ventasPorCiudadM` | Agrupa ventas con `reduce`. | `O(n)` | `O(n)` | Construye un objeto y arreglos que guardan las `n` referencias. | 0,306 ms |
| `totalPorCiudad` | Suma ventas por ciudad normalizada con `trim`. | `O(n)` | `O(c)`, hasta `O(n)` | Un recorrido y un acumulador por ciudad distinta. | 0,523 ms |
| `totalPorCiudadM` | Suma ventas por ciudad usando `reduce`. | `O(n)` | `O(c)`, hasta `O(n)` | Un recorrido y un acumulador por ciudad distinta. | 0,485 ms |
| `unidadesPorProducto` | Cuenta unidades por producto normalizado. | `O(n)` | `O(p)`, hasta `O(n)` | Un recorrido y una entrada por producto distinto. | 24,712 ms |
| `topProductosPorValor` | Agrupa valores, ordena los productos y devuelve hasta `k`. | `O(n + p log p)`; peor caso `O(n log n)` | `O(p)`, hasta `O(n)` | Acumula por producto y crea arreglos temporales para ordenar y cortar resultados. | 24,151 ms |
| `ventasDelDia` | Filtra ventas de una fecha. | `O(n)` | `O(n)` | Revisa todas las ventas; el resultado podría contenerlas todas. | 0,310 ms |
| `totalVendidoInstrumentado` (`totalVendidoI`) | Suma valores y registra visitas/comparaciones. | `O(n)` | `O(1)` | Un recorrido; para 10.000 ventas registra 10.000 visitas. | 0,127 ms; 10.000 visitas |
| `ventaMayorInstrumentado` (`ventaMayorI`) | Busca la venta mayor y cuenta operaciones. | `O(n)` | `O(1)` | Un recorrido; 10.000 visitas y 9.999 comparaciones. | 0,104 ms; 19.999 operaciones |
| `totalPorCiudadInstrumentado` (`totalPorCiudadI`) | Suma por ciudad y cuenta operaciones. | `O(n)` | `O(c)`, hasta `O(n)` | Un recorrido; 10.000 visitas y una comprobación por venta. | 0,466 ms; 20.000 operaciones |
| `primeraVenta` | Devuelve la venta del índice cero. | `O(1)` | `O(1)` | Acceso directo, sin recorrer ni copiar la lista. | 1 acceso; <0,001 ms |
| `clientesRecurrentes` (referencia original) | Devuelve clientes que aparecen en más de una venta. | `O(n²)` | `O(u)`, hasta `O(n)` | Compara todos los pares: `n(n−1)/2`; el Set y el resultado guardan clientes. | 377,664 ms |
| `clientesRecurrentesSet` | Encuentra clientes repetidos con Sets de vistos y recurrentes. | `O(n)` esperado | `O(u)`, hasta `O(n)` | Una pasada; `has`/`add` evitan comparar parejas y duplicar resultados. | 1,483 ms |
| `comprasPorCliente` | Devuelve un Map con la cantidad de compras por cliente. | `O(n)` esperado | `O(u)`, hasta `O(n)` | Una pasada; el Map guarda una frecuencia por cliente único. | 0,934 ms |
| `clientesRecurrentesMap` | Devuelve clientes con más de una compra, usando `comprasPorCliente`. | `O(n)` esperado | `O(u)`, hasta `O(n)` | Cuenta en una pasada y selecciona frecuencias > 1 en otra. | 1,076 ms |
| `comboRegaloFuerzaBruta` | Busca por fuerza bruta dos productos que sumen el valor objetivo. | `O(m²)` | `O(1)` | Compara todos los pares del catálogo de `m` productos. | <0,001 ms mediana con catálogo de 8 productos |
| `comboRegalo` (`comboRegaloMap`) | Busca el complemento del precio con un Map. | `O(m)` esperado | `O(m)` | Una pasada por el catálogo; guarda precios ya vistos. | <0,001 ms mediana con catálogo de 8 productos |
| `productoEstrellaPorCiudad` | Cuenta productos por ciudad y devuelve el más vendido de cada una. | `O(n)` esperado | `O(n)` | Cuenta en Maps anidados y recorre las frecuencias para seleccionar el máximo; empates ganan el primer producto visto. | 27,117 ms |
| `primerClienteUnico` | Devuelve el primer cliente con una sola compra. | `O(n)` esperado | `O(u)` | Un Map de frecuencias y una segunda pasada respetando el orden de ventas. | 0,570 ms |
| `mejorSemana` | Agrupa ingresos y ventas por semana (lunes a domingo). | `O(n)` esperado | `O(w)` | Una pasada para contar y otra por semanas para hallar el máximo; en empate, gana la semana más temprana. | 16,941 ms |
| `totalCiudadCadena` | Normaliza, filtra y suma ventas de una ciudad con `map`, `filter`, `map`, `reduce`. | `O(n)` | `O(n)` | Hace cuatro recorridos secuenciales y crea tres arreglos intermedios. | 2,123 ms |
| `totalCiudadUnaPasada` | Suma ventas de una ciudad en un solo ciclo. | `O(n)` | `O(1)` respecto a `n` | Un recorrido, un acumulador y ningún arreglo intermedio. | 1,734 ms |
| `normalizarProducto` (privada) | Limpia el nombre y unifica la forma del producto. | `O(L)` | `O(L)` | Las operaciones de texto dependen de la longitud del nombre. | 24,027 ms por 10.000 llamadas |
| `normalizarCiudad` (privada) | Limpia espacios, tildes y mayúsculas de una ciudad. | `O(L)` | `O(L)` | Las cadenas temporales crecen con la longitud del texto. | 1,767 ms por 10.000 llamadas |

`totalCiudadCadena` recorre las `n` ventas con `map` y `filter`, y las `m` coincidencias con el segundo `map` y `reduce`: `2n + 2m ≤ 4n`. Los cuatro recorridos siguen siendo `O(n)` porque Big O elimina el factor constante. La versión de una pasada también tarda `O(n)`, pero usa menos memoria adicional.

Las mediciones de `unidadesPorProducto` y `topProductosPorValor` incluyen la normalización de nombres. Los normalizadores se midieron aparte en el mismo lote; no son exportaciones públicas del motor. Para `topProductosPorValor`, el generador usa cinco productos posibles, por lo que esta medición no representa el caso extremo en que cada venta sea un producto distinto.

## Comparación de reporte v0.1 y v1.0

Se comparó el código del reporte de la revisión histórica `07fe6ed` (`v0.1: reporte completo de Cafe Origen`) con el reporte final. Para alimentar la v0.1 con 10.000 y 100.000 ventas, se usó un adaptador temporal que suministró datos del mismo generador y semilla fija que recibió v1.0; no se modificó ni se incluyó ese adaptador en el proyecto. Se midieron tres ejecuciones completas por tamaño y se informa la mediana. El tiempo incluye inicio de Node.js, generación, cálculos, formato y salida capturada. La v0.1 calcula los reportes que existían entonces; v1.0 agrega clientes recurrentes, estrella por ciudad, combo, cupón y mejor semana, así que los tiempos de extremo a extremo no comparan exactamente el mismo volumen de análisis. Medición en Windows con Node.js 26.13.0.

| Ventas | Reporte v0.1 | Reporte v1.0 completo | Diferencia de tiempo | Límites |
|---:|---:|---:|---:|---|
| 10.000 | 143,1 ms | 189,7 ms | +32,5% | Ambas versiones ejecutaron generación, reporte y salida |
| 100.000 | 681,1 ms | 1.119,1 ms (1.164 ms en ejecución directa) | +64,3% | v1.0 termina bajo el límite de 5 s |

El tiempo total crece porque v1.0 entrega cinco análisis adicionales; no es una regresión de un algoritmo equivalente. En el análisis de clientes, la fuerza bruta tardó 377,7 ms con 10.000 ventas, mientras que Set tardó 1,5 ms y Map 1,1 ms; a 100.000 ventas, Set tardó 17,9 ms y Map 16,6 ms. El reporte final llama a `clientesRecurrentesSet`, no a la referencia cuadrática. También usa `comboRegalo` (una pasada), agrupamientos Map lineales y `mejorSemana`; `comboRegaloFuerzaBruta` y `clientesRecurrentes` se conservan solo para comparación y no son invocados por el reporte. Las mediciones se realizaron con Node.js en Windows y pueden variar en otros equipos.

## Proyección

Estimación orientativa para 1.000.000 de ventas: se multiplica por 100 desde 10.000 para funciones lineales ya medidas allí, por 10.000 para la referencia `clientesRecurrentes` (cuadrática) y se mantiene el tiempo para `O(1)`. Para las versiones Set/Map se extrapola por 10 desde la medición de 100.000. La proyección de `topProductosPorValor` supone que el catálogo del generador sigue fijo en cinco productos; con muchos productos distintos, el ordenamiento aumentaría el tiempo.

| Función/reporte | Escalado aplicado | Tiempo estimado para 1.000.000 |
|---|---:|---:|
| `valorVenta` (1.000.000 llamadas) | `×100` | 32,2 ms |
| `valorVentas` | `×100` | 9,7 ms |
| `totalVendido` | `×100` | 9,1 ms |
| `unidadesVendidas` | `×100` | 15,6 ms |
| `ventaMayor` | `×100` | 10,9 ms |
| `ticketPromedio` | `×100` | 1,7 ms |
| `ventasporCiudad` | `×100` | 54,2 ms |
| `totalVendidoM` | `×100` | 11,1 ms |
| `unidadesVendidasM` | `×100` | 10,5 ms |
| `ventasPorCiudadM` | `×100` | 30,6 ms |
| `totalPorCiudad` | `×100` | 52,3 ms |
| `totalPorCiudadM` | `×100` | 48,5 ms |
| `unidadesPorProducto` | `×100` | 2,47 s |
| `topProductosPorValor` | `×100`, cinco productos posibles | 2,42 s |
| `ventasDelDia` | `×100` | 31,0 ms |
| `totalVendidoInstrumentado` (`totalVendidoI`) | `×100` | 12,7 ms |
| `ventaMayorInstrumentado` (`ventaMayorI`) | `×100` | 10,4 ms |
| `totalPorCiudadInstrumentado` (`totalPorCiudadI`) | `×100` | 46,6 ms |
| `primeraVenta` | `×1` | <0,001 ms |
| `clientesRecurrentes` (referencia original) | `×10.000` desde 10.000 | 62,9 min |
| `clientesRecurrentesSet` | `×10` desde 100.000 | 179 ms |
| `comprasPorCliente` | `×10` desde 100.000 | 104 ms |
| `clientesRecurrentesMap` | `×10` desde 100.000 | 166 ms |
| `comboRegaloFuerzaBruta` (catálogo fijo de 8) | `×1` respecto a ventas | <0,001 ms |
| `comboRegalo` (`comboRegaloMap`, catálogo fijo de 8) | `×1` respecto a ventas | <0,001 ms |
| `productoEstrellaPorCiudad` | `×100` desde 10.000 | 2,71 s |
| `primerClienteUnico` | `×100` desde 10.000 | 57 ms |
| `mejorSemana` | `×100` desde 10.000 | 1,69 s |
| `totalCiudadCadena` | `×100` | 212 ms |
| `totalCiudadUnaPasada` | `×100` | 173 ms |
| `normalizarProducto` (1.000.000 llamadas) | `×100` | 2,40 s |
| `normalizarCiudad` (1.000.000 llamadas) | `×100` | 177 ms |

Estas proyecciones son aproximaciones, no garantías de tiempo real: el costo de asignaciones, la recolección de memoria, el hardware y la distribución de ciudades/productos pueden cambiar los resultados. El caso cuadrático de clientes recurrentes es el que más crece: la extrapolación indica decenas de minutos para un millón de ventas.

El reporte final no invoca los algoritmos de referencia `clientesRecurrentes` (`O(n²)`) ni `comboRegaloFuerzaBruta` (`O(m²)`). Para las funciones dependientes de ventas usa Set/Map en una o dos pasadas; las funciones reportadas son lineales en `n` esperado, salvo `topProductosPorValor`, que ordena por productos distintos (`O(n + p log p)`). El generador limita `p` a cinco productos; por eso el comando de producción actual no tiene una etapa `O(n²)`.

## Riesgos

El orden prioriza la complejidad temporal en el peor caso; entre funciones con crecimiento parecido, considera el tiempo proyectado y el espacio auxiliar que puede crecer con los datos. Los tiempos se midieron con el generador actual, que limita ciudades y productos distintos, así que no sustituyen el análisis del peor caso.

| Riesgo | Funciones | Por qué aumenta al crecer los datos |
|---|---|---|
| 1 — Muy alto (referencia; no usar para grandes entradas) | `clientesRecurrentes` | Compara todos los pares (`O(n²)`). La proyección desde la medición final para un millón de ventas ronda 63 minutos. Para producción, usar Set o Map. |
| 2 — Alto | `topProductosPorValor` | Ordena los productos distintos: `O(n + p log p)` y hasta `O(n log n)` si `p` crece con `n`; además, usa espacio `O(p)`. La medición de 2,42 s asume los cinco productos fijos del generador. |
| 3 — Alto | `unidadesPorProducto` | Recorre todas las ventas y normaliza cada nombre; la proyección medida es 2,47 s por millón. El objeto ocupa `O(p)` espacio. |
| 4 — Medio alto | `totalCiudadCadena` | Hace cuatro recorridos secuenciales y crea tres arreglos intermedios de hasta `n` elementos. Su tiempo es `O(n)`, pero su espacio adicional también es `O(n)`. |
| 5 — Medio | `ventasporCiudad`, `ventasPorCiudadM`, `ventasDelDia` | Su tiempo es `O(n)` y los resultados pueden retener referencias a un número proporcional de ventas, hasta `O(n)` espacio. |
| 6 — Medio | `totalCiudadUnaPasada` | Recorre todas las ventas (`O(n)`), pero no crea colecciones proporcionales a `n`; usa `O(1)` espacio adicional. |
| 7 — Bajo a medio | `totalPorCiudad`, `totalPorCiudadM`, `totalPorCiudadInstrumentado` (`totalPorCiudadI`) | Tiempo `O(n)`; guardan un acumulador por ciudad distinta (`O(c)`, hasta `O(n)`). El generador usa pocas ciudades, pero datos con muchas ciudades elevan la memoria. |
| 8 — Bajo | `valorVentas`, `totalVendido`, `unidadesVendidas`, `ventaMayor`, `ticketPromedio`, versiones `M` e instrumentadas de acumulación/máximo | Hacen recorridos lineales, pero solo mantienen escalares o contadores: `O(1)` espacio adicional. |
| 9 — Bajo | `clientesRecurrentesSet`, `comprasPorCliente`, `clientesRecurrentesMap`, `productoEstrellaPorCiudad`, `primerClienteUnico`, `mejorSemana` | Una o dos pasadas lineales y mapas de frecuencias por cliente, ciudad-producto o semana. El espacio auxiliar puede llegar a `O(n)` en el peor caso. Set y Map procesaron 100.000 ventas en 17,938 ms y 16,641 ms. |
| 10 — Muy bajo | `primeraVenta`, `valorVenta` por llamada | `primeraVenta` es `O(1)`; `valorVenta` también es `O(1)` por registro. El lote de un millón de llamadas a `valorVenta` crece linealmente porque repite esa operación por venta. |

Los normalizadores son `O(L)` por llamada y sus costos ya están incluidos en las funciones de producto y ciudad; por sí solos no recorren la lista completa.

## Optimización aplicada

La versión original `clientesRecurrentes` se conserva como referencia didáctica. Su doble ciclo vuelve a comparar identificadores para cada pareja posible y hace `n(n−1)/2` comparaciones. Para entradas grandes, se implementaron dos alternativas:

- `clientesRecurrentesSet` guarda clientes ya vistos y agrega al Set de recurrentes los que aparecen de nuevo.
- `comprasPorCliente` guarda en un Map una frecuencia por cliente; `clientesRecurrentesMap` selecciona los que tienen más de una compra.

Ambas alternativas son `O(n)` esperado en tiempo y `O(u)` en memoria adicional. Las pruebas comparan las salidas ordenadas con los 12 registros del Día 1 y con 5.000 ventas generadas. En la ejecución registrada, ambas cumplieron el objetivo de menos de un segundo para 100.000 ventas. El costo es usar espacio proporcional a los clientes distintos para evitar la repetición cuadrática.

