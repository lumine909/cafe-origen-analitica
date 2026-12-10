# Diccionario de datos

id   Número (Number) Identificador único de cada registro de venta.
fecha   Texto (String) Fecha en que se realizó la venta, representada en formato AAAA-MM-DD.
cliente  Texto (String) Código identificador del cliente que realizó la compra.
producto   Texto (String) Nombre del producto vendido.
ciudad   Texto (String) Ciudad asociada al cliente o a la venta.
cantidad   Número (Number) Número de unidades vendidas del producto en la transacción.
precio   Número (Number) Precio unitario del producto en pesos colombianos.

# Pruebas de funciones analíticas

Se probaron las funciones con las 12 ventas, con un arreglo de una venta (`id: 1`) y con un arreglo vacío. `valorVenta` recibe un registro, no un arreglo; por eso se probó aplicándola a cada registro con `map`. Si el arreglo está vacío, el resultado de ese mapeo es `[]`.

| Función | Arreglo completo | Una venta (id 1) | Arreglo vacío |
|---|---:|---:|---:|
| `valorVenta` aplicada con `map` | `[84000, 26000, 95000, 42000, 135000, 52000, 120000, 84000, 90000, 168000, 95000, 78000]` | `[84000]` | `[]` |
| `valorVentas` | `1069000` | `84000` | `0` |
| `totalVendido` | `1069000` | `84000` | `0` |
| `unidadesVendidas` | `23` | `2` | `0` |
| `ventaMayor` | Venta `id: 10` ($168000) | Venta `id: 1` ($84000) | `null` (no hay registro mayor) |
| `ticketPromedio` | `$89083.33` | `$84000` | `0` |
| `ventasporCiudad` | 6 grupos: Medellin (4), Bogota (3), cali (1), Bogotá (1), Cali (2), Pereira (1) | `{ Medellin: [id 1] }` | `{}` |

Para el promedio, se usa el valor total dividido entre el número de transacciones. Con cero transacciones se devuelve `0`, evitando dividir entre cero. Las ciudades se agrupan respetando exactamente mayúsculas y tildes escritas en los datos.

## Trazas manuales

La tabla recorre los registros en orden. El valor de cada venta se calcula como `cantidad × precio`; la columna de total suma esos valores y la de mayor conserva la transacción de mayor valor vista hasta ese punto.

| ID | Cálculo del valor | Valor de venta ($) | Total acumulado ($) | Mayor hasta el momento |
|---:|---|---:|---:|---:|
| 1 | 2 × 42000 | 84000 | 84000 | 1 ($84000) |
| 2 | 1 × 26000 | 26000 | 110000 | 1 ($84000) |
| 3 | 1 × 95000 | 95000 | 205000 | 3 ($95000) |
| 4 | 1 × 42000 | 42000 | 247000 | 3 ($95000) |
| 5 | 3 × 45000 | 135000 | 382000 | 5 ($135000) |
| 6 | 2 × 26000 | 52000 | 434000 | 5 ($135000) |
| 7 | 1 × 120000 | 120000 | 554000 | 5 ($135000) |
| 8 | 2 × 42000 | 84000 | 638000 | 5 ($135000) |
| 9 | 2 × 45000 | 90000 | 728000 | 5 ($135000) |
| 10 | 4 × 42000 | 168000 | 896000 | 10 ($168000) |
| 11 | 1 × 95000 | 95000 | 991000 | 10 ($168000) |
| 12 | 3 × 26000 | 78000 | 1069000 | 10 ($168000) |

La traza manual da un total de `$1069000` y una venta mayor con `id: 10` por `$168000`; coincide con `valorVentas(ventas)`, `totalVendido(ventas)` y `ventaMayor(ventas)` comprobados por el programa. El promedio también coincide: `$1069000 ÷ 12 = $89083.33` (aproximado).

Las pruebas automatizadas se ejecutan con `node src/analitica.test.js`.

# Preguntas de análisis por función

Para documentar el razonamiento de cada función se describen las cinco preguntas de trabajo: qué se recorre, qué se filtra, qué se transforma, qué se acumula y cómo se agrupa.

| Función | ¿Qué recorro? | ¿Qué filtro? | ¿Qué transformo? | ¿Qué acumulo? | ¿Cómo agrupo? |
|---|---|---|---|---|---|
| `valorVenta(venta)` | Un registro de venta | Nada | Cantidad por precio unitario | Nada; devuelvo el valor individual | No agrupa |
| `valorVentas(ventas)` | Todas las ventas con un ciclo `for...of` | Nada | Cada venta mediante `valorVenta` | La suma de los valores individuales | No agrupa |
| `totalVendido(ventas)` | Todas las ventas con un ciclo `for...of` | Nada | Cada venta mediante `valorVenta` | El total vendido | No agrupa |
| `unidadesVendidas(ventas)` | Todas las ventas con un ciclo `for...of` | Nada | Cada registro a su cantidad | La cantidad total de unidades | No agrupa |
| `ventaMayor(ventas)` | Todas las ventas con un ciclo `for...of` | La venta cuyo valor supera al mayor registrado | Cada venta a `cantidad × precio` | El registro de mayor valor encontrado | No agrupa |
| `ticketPromedio(ventas)` | El arreglo completo, indirectamente mediante `valorVentas` | Los arreglos vacíos para evitar dividir entre cero | La suma total a una división por cantidad de ventas | El promedio por venta | No agrupa |
| `ventasporCiudad(ventas)` | Todas las ventas con un ciclo `for...of` | Nada | Cada venta a una entrada asociada a su ciudad | Los registros de venta | Por el nombre exacto de `venta.ciudad` |
| `totalVendidoM(ventas)` | Todas las ventas con `reduce` | Nada | Cada venta mediante `valorVenta` | El total vendido | No agrupa |
| `unidadesVendidasM(ventas)` | Todas las ventas con `reduce` | Nada | Cada registro a su cantidad | La cantidad total de unidades | No agrupa |
| `ventasPorCiudadM(ventas)` | Todas las ventas con `reduce` | Nada | Cada venta a una entrada asociada a su ciudad | Los registros de cada grupo | Por el nombre exacto de `venta.ciudad` |
| `totalPorCiudad(ventas)` | Todas las ventas con un ciclo `for...of` | Nada | La ciudad mediante `.trim()` y el registro mediante `valorVenta` | El dinero vendido por ciudad | Por ciudad normalizada quitando espacios extremos |
| `topProductosPorValor(ventas, k)` | Todas las ventas y luego el arreglo convertido con `Object.entries` | Actualmente no se aplica un filtro, y `k` debe usarse al tomar los primeros elementos | Cada venta a su producto y a su valor individual | El valor total generado por cada producto | Por el nombre exacto de `venta.producto` |

# Resultado de la ejecución de verificar.js

Se ejecutó `node src\verificar.js` desde la carpeta raíz.

- `Total vendido`: OK
- `Unidades vendidas`: OK
- `Ventas por ciudad`: OK
- `Total por ciudad`: no llegó a comparar; el programa terminó con `ReferenceError: totalPorCiudad is not defined`

La causa observable en el estado actual es que `verificar.js` no importa `totalPorCiudad` ni `totalPorCiudadM` en su desestructuración. Además, `totalPorCiudadM` todavía no está implementado ni exportado en `analitica.js`. El resultado completo no puede confirmarse como “OK” hasta definir y exportar la versión con métodos e importar ambas funciones del par.

# Incidentes reportados por la gerente

## Incidente 1: separación incorrecta de una ciudad por espacios finales

- **Síntoma:** una venta de `"Bogotá"` y otra de `"Bogotá "` aparecen como dos ciudades distintas en el agrupamiento.
- **Entrada que lo produce:** dos objetos con `ciudad: "Bogotá"` y `ciudad: "Bogotá "`, ambos con `cantidad: 1` y `precio: 84000`.
- **Hipótesis:** la agrupación usa `venta.ciudad` directamente como clave y no elimina los espacios finales.
- **Prueba realizada:** se simuló el comportamiento antiguo con una clave sin normalizar:

  ```js
  const agrupacionAntigua = {};
  for (const venta of entrada) {
      agrupacionAntigua[venta.ciudad] =
          (agrupacionAntigua[venta.ciudad] || 0) + venta.cantidad * venta.precio;
  }
  ```

  El resultado fue:

  ```text
  { 'Bogotá': 84000, 'Bogotá ': 84000 }
  ```

- **Causa:** faltaba aplicar `.trim()` a `venta.ciudad`, por lo que el espacio final formaba parte de la clave.
- **Corrección:** `totalPorCiudad` y `totalPorCiudadM` usan `const ciudad = venta.ciudad.trim()` antes de inicializar y acumular.
- **Prueba de corrección:** con los mismos dos registros ejecutamos `totalPorCiudad(entrada)`. La salida fue `{ 'Bogotá': 168000 }`, es decir, una sola ciudad con el total combinado.

## Incidente 2: el verificador finalizaba por una función no definida

- **Síntoma:** al ejecutar `node src\verificar.js`, los tres primeros indicadores mostraban `OK`, pero el proceso terminaba al comparar “Total por ciudad”.
- **Entrada que lo produce:** el arreglo completo `ventas` y la llamada `verificarIndicador("Total por ciudad", totalPorCiudad(ventas), totalPorCiudadM(ventas))`.
- **Hipótesis:** `totalPorCiudadM` no estaba definido ni disponible para `verificar.js`.
- **Prueba realizada:** se reprodujo el resultado observado al ejecutar el verificador con esa llamada. JavaScript indicó:

  ```text
  ReferenceError: totalPorCiudadM is not defined
  ```

- **Causa:** la comparación existía en `verificar.js`, pero faltaba implementar, exportar e importar `totalPorCiudadM`.
- **Corrección:** se agregó `function totalPorCiudadM(ventas)` con `reduce`, se exportó en `module.exports` y se importó en `verificar.js`.
- **Prueba de corrección:** se ejecutó nuevamente `node src\verificar.js`. El resultado fue:

  ```text
  Total vendido: OK
  Unidades vendidas: OK
  Ventas por ciudad: OK
  Total por ciudad: OK
  ```

# Predicción de medición de operaciones

Antes de ejecutar las mediciones se espera que las tres funciones instrumentadas sean lineales:

- `totalVendidoInstrumentado`: visita cada elemento una vez. Si `n` se multiplica por 10, las operaciones deberían multiplicarse aproximadamente por 10.
- `ventaMayorInstrumentado`: visita cada elemento una vez y compara desde la segunda venta. Si `n` se multiplica por 10, las visitas deberían multiplicarse por 10 y las comparaciones deberían acercarse a `n - 1`, por lo que también crecerían aproximadamente 10 veces.
- `totalPorCiudadInstrumentado`: visita cada elemento una vez y realiza una comparación de clave por elemento. Si `n` se multiplica por 10, las visitas y comparaciones deberían multiplicarse aproximadamente por 10.
- `primeraVenta`: accede directamente al índice `0`; no debería recorrer el arreglo. Si `n` se multiplica por 10, su número de operaciones debería permanecer en 1.

# Resultados de la medición

Se ejecutó `node src\medir.js` con datos generados por `generarVentas(n)`. Para separar operaciones se contaron visitas y comparaciones; la columna principal muestra la suma de ambas.

| n | totalVendido | ventaMayor (operaciones; visitas/comparaciones) | totalPorCiudad (operaciones; visitas/comparaciones) | primeraVenta |
|---:|---:|---:|---:|---:|
| 100 | 100 | 199 (100/99) | 200 (100/100) | 1 |
| 1000 | 1000 | 1999 (1000/999) | 2000 (1000/1000) | 1 |
| 10000 | 10000 | 19999 (10000/9999) | 20000 (10000/10000) | 1 |
| 100000 | 100000 | 199999 (100000/99999) | 200000 (100000/100000) | 1 |

Al pasar de cada tamaño al siguiente, que es multiplicar `n` por 10:

- `totalVendidoInstrumentado` crece de 100 a 100.000; sus operaciones se multiplican aproximadamente por 10 en cada paso.
- `ventaMayorInstrumentado` pasa de 199 a 199.999 operaciones. Sus visitas siguen siendo `n` y sus comparaciones `n - 1`, por lo que crece aproximadamente de forma lineal.
- `totalPorCiudadInstrumentado` pasa de 200 a 200.000 operaciones. Las visitas son `n` y las comparaciones también son `n`, por lo que también crece aproximadamente de forma lineal.
- `primeraVenta` realiza siempre 1 operación, tanto con 100 como con 100.000 ventas.

Las mediciones confirmaron la predicción: las tres funciones que recorren el arreglo tienen complejidad aproximadamente lineal (`O(n)`), mientras que `primeraVenta` tiene complejidad constante (`O(1)`).

## Comparación entre predicción y resultado

La predicción coincidió con los conteos de las cuatro entradas: al aumentar `n` diez veces, las funciones que recorren las ventas aumentan sus operaciones aproximadamente diez veces. No aparece crecimiento cuadrático en ninguna de estas implementaciones.

| Función | Clasificación | Justificación en el código | Evidencia medida |
|---|---|---|---|
| `totalVendidoInstrumentado` | `O(n)` | Tiene un solo `for...of` que visita cada venta una vez y suma su valor; no hay otro ciclo anidado. | 100, 1.000, 10.000 y 100.000 visitas para esos mismos valores de `n`. |
| `ventaMayorInstrumentado` | `O(n)` | Recorre las ventas una vez. Después de la primera, hace una comparación por venta; no vuelve a recorrer el arreglo dentro del ciclo. | 199, 1.999, 19.999 y 199.999 operaciones (`n` visitas + `n - 1` comparaciones). |
| `totalPorCiudadInstrumentado` | `O(n)` | Tiene un solo ciclo, con una visita y una comprobación de clave por venta. | 200, 2.000, 20.000 y 200.000 operaciones (`n` visitas + `n` comparaciones). |
| `primeraVentaInstrumentada` | `O(1)` | Accede directamente a `ventas[0]`; el tamaño del arreglo no cambia la cantidad de accesos. | 1 operación para los cuatro tamaños, de 100 a 100.000. |

`O(n²)` describiría una función con trabajo proporcional a `n × n`, por ejemplo dos ciclos que recorren todas las ventas, uno dentro del otro. El código medido no tiene esos ciclos anidados y sus conteos no se multiplican por 100 cuando `n` se multiplica por 10; por eso ninguna de las cuatro funciones medidas se clasifica como `O(n²)`.

# Clientes recurrentes

`clientesRecurrentes(ventas)` devuelve los identificadores de clientes que aparecen en más de una venta. Se probó con los 12 registros del Día 1 y devuelve `['C01', 'C02', 'C03']`; con cero o una venta devuelve `[]`.

## Traza manual con 5 ventas

Entrada de clientes en orden: `[A, B, A, C, B]`. Se comparan todos los pares una sola vez (`i < j`). Cuando coinciden, se agrega el cliente al conjunto de recurrentes:

| Comparación | Pareja de índices | Clientes comparados | ¿Coinciden? | Recurrentes acumulados |
|---:|---|---|---|---|
| 1 | (0, 1) | A, B | No | `[]` |
| 2 | (0, 2) | A, A | Sí | `[A]` |
| 3 | (0, 3) | A, C | No | `[A]` |
| 4 | (0, 4) | A, B | No | `[A]` |
| 5 | (1, 2) | B, A | No | `[A]` |
| 6 | (1, 3) | B, C | No | `[A]` |
| 7 | (1, 4) | B, B | Sí | `[A, B]` |
| 8 | (2, 3) | A, C | No | `[A, B]` |
| 9 | (2, 4) | A, B | No | `[A, B]` |
| 10 | (3, 4) | C, B | No | `[A, B]` |

Con 5 ventas se hacen 10 comparaciones. Para `n` ventas, el primer registro se compara con `n - 1` posteriores, el segundo con `n - 2`, y así hasta el penúltimo con 1:

`(n - 1) + (n - 2) + ... + 1 = n(n - 1) / 2`.

Por lo tanto, esta implementación hace exactamente `n(n - 1) / 2` comparaciones entre clientes y su complejidad es `O(n²)`.

## Tiempo de ejecución y crecimiento

Se midió `clientesRecurrentes` con `console.time` y `console.timeEnd`, usando `generarVentas(n)` y la implementación actual, que compara todos los pares y guarda resultados en un `Set`.

| n | Comparaciones entre pares `n(n - 1) / 2` | Tiempo medido |
|---:|---:|---:|
| 1.000 | 499.500 | 4,445 ms |
| 2.000 | 1.999.000 | 12,331 ms |
| 4.000 | 7.998.000 | 54,395 ms |
| 8.000 | 31.996.000 | 271,585 ms |
| 16.000 | 127.992.000 | 1,089 s |

Los arreglos se generaron antes de iniciar cada temporizador, así el tiempo registrado corresponde a `clientesRecurrentes`. Al duplicar `n`, el número exacto de comparaciones se aproxima a cuadruplicarse. En esta ejecución los tiempos crecieron 2,77, 4,41, 4,99 y 4,01 veces, respectivamente. El tiempo real puede variar por el calentamiento de Node.js y las condiciones de ejecución; el conteo `n(n - 1) / 2` confirma el crecimiento `O(n²)`.

### Costo oculto de `recurrentes.includes`

`Array.prototype.includes` busca recorriendo el arreglo hasta hallar el elemento o llegar al final, por lo que cuesta `O(r)` si `r` es la cantidad de clientes recurrentes ya encontrados. Si se llama a `recurrentes.includes(cliente)` dentro del doble ciclo, en el peor caso puede añadir hasta `O(n)` trabajo a cada una de las `O(n²)` comparaciones, y llevar el algoritmo a `O(n³)`.

La implementación actual no usa `recurrentes.includes`: almacena identificadores en un `Set` y usa `Set.add`, cuya consulta/inserción tiene costo promedio constante. Así se evita ese recorrido adicional y la complejidad se mantiene en `O(n²)`, determinada por la comparación de todos los pares.

# Total vendido para una ciudad: cadena de métodos vs. una pasada

Se agregaron dos implementaciones que normalizan ciudad quitando espacios extremos/repetidos, ignorando mayúsculas y diferencias de tildes. Por eso, por ejemplo, `Bogota` y `Bogotá` se consultan como la misma ciudad.

- `totalCiudadCadena(ventas, ciudad)` aplica `map` para normalizar la ciudad de cada registro, `filter` para seleccionar la ciudad, otro `map` para calcular el valor de cada venta seleccionada y `reduce` para sumarlos.
- `totalCiudadUnaPasada(ventas, ciudad)` normaliza la ciudad consultada y recorre `ventas` con un único `for...of`; compara cada ciudad y suma el valor cuando coincide.

Se verificaron ambas con 10.000 ventas de `generarVentas(10000)` para Bogota, Medellin, Cali y Pereira; en cada caso devolvieron el mismo total.

| Versión | Recorridos del arreglo original | Recorridos de resultados filtrados | Arreglos nuevos | Tiempo | Espacio auxiliar |
|---|---:|---:|---:|---|---|
| Cadena (`map` → `filter` → `map` → `reduce`) | 2 (`map` y `filter`, ambos revisan las `n` entradas) | 2 (`map` y `reduce`, sobre las `m` coincidencias) | 3 (`map`, `filter` y el segundo `map`) | `O(n)` | `O(n)` |
| Una pasada | 1 (visita las `n` entradas) | 0 | 0 | `O(n)` | `O(1)` |

La cadena de métodos no es cuadrática: sus métodos recorren arreglos de forma secuencial, de modo que el trabajo total es como máximo proporcional a `n`. La versión de una pasada también tarda `O(n)`, pero evita dos arreglos temporales, dos pasos sobre coincidencias y reduce el espacio extra a constante.

## Por qué ambas versiones tardan O(n)

En `totalCiudadCadena`, `map` y `filter` recorren las `n` ventas, y el segundo `map` y `reduce` recorren las `m` coincidencias (`0 ≤ m ≤ n`). El trabajo es `n + n + m + m`, como máximo `4n`; aunque son cuatro recorridos secuenciales, al simplificar Big O se eliminan los factores constantes: `O(4n) = O(n)`. La versión de una pasada hace un recorrido de `n`, por lo que también es `O(n)`. Repetir un número fijo de recorridos no vuelve cuadrático el algoritmo; para `O(n²)` se requiere trabajo proporcional a `n × n`, por ejemplo comparar cada venta con todas las demás.

## Complejidad espacial de las funciones del motor

La tabla clasifica el espacio adicional en el peor caso según `n`, la cantidad de ventas. Se excluye la entrada recibida y se incluye la memoria de las estructuras que la función devuelve. `c`, `p` y `u` indican respectivamente la cantidad de ciudades, productos y clientes distintos; cada una puede crecer hasta `n`.

| Función | Espacio | Motivo |
|---|---|---|
| `valorVenta`, `valorVentas`, `totalVendido`, `unidadesVendidas` | `O(1)` | Operan con números y un acumulador; no crean estructuras que crezcan con `n`. |
| `ventaMayor`, `ticketPromedio` | `O(1)` | Conservan una referencia a la venta mayor o unos pocos valores escalares. `ticketPromedio` delega en `valorVentas`, que también usa espacio constante. |
| `totalVendidoM`, `unidadesVendidasM` | `O(1)` | Sus `reduce` mantienen un acumulador numérico. |
| `primeraVenta` | `O(1)` | Devuelve una referencia al primer registro, sin copiarlo. |
| `totalVendidoInstrumentado` / `totalVendidoI` | `O(1)` | Actualiza el acumulador y los campos fijos del contador recibido. |
| `ventaMayorInstrumentado` / `ventaMayorI` | `O(1)` | Mantiene una referencia y dos contadores de tamaño fijo. |
| `totalPorCiudad`, `totalPorCiudadM` | `O(c)`, hasta `O(n)` | Devuelven un objeto con un total por cada ciudad distinta. No son `O(1)`: en el peor caso hay `n` ciudades. |
| `totalPorCiudadInstrumentado` / `totalPorCiudadI` | `O(c)`, hasta `O(n)` | El objeto acumulador contiene una propiedad por ciudad distinta; el contador recibido ocupa espacio fijo. |
| `ventasporCiudad`, `ventasPorCiudadM` | `O(n)` | El resultado agrupa todas las ventas y conserva una referencia a cada registro en sus arreglos. |
| `unidadesPorProducto` | `O(p)`, hasta `O(n)` | Devuelve un objeto con una entrada por producto distinto. |
| `topProductosPorValor` | `O(p)`, hasta `O(n)` | El objeto de totales y los arreglos de `Object.entries`, `map` y `slice` crecen con los productos distintos. `slice` devuelve hasta `min(k, p)` elementos. |
| `ventasDelDia` | `O(n)` | El arreglo de resultados puede contener todas las ventas si todas coinciden con la fecha. |
| `clientesRecurrentes` | `O(u)`, hasta `O(n)` | El `Set` y el arreglo final pueden contener hasta un identificador por cliente distinto. |
| `totalCiudadCadena` | `O(n)` | Crea tres arreglos intermedios (`map`, `filter`, `map`), cada uno de tamaño máximo `n`; `reduce` solo usa un acumulador. |
| `totalCiudadUnaPasada` | `O(1)` respecto a `n` | Mantiene el total y la ciudad normalizada; no crea colecciones proporcionales a la cantidad de ventas. |
| `normalizarProducto`, `normalizarCiudad` | `O(L)` respecto al texto | La normalización crea cadenas temporales proporcionales a la longitud `L` del nombre. Si los campos de texto tienen longitud acotada, es `O(1)` respecto a `n`. |

En síntesis, las funciones que solo calculan o actualizan valores escalares usan memoria adicional `O(1)`. Las funciones que crean objetos o arreglos por ciudad, producto, cliente o venta necesitan espacio proporcional a esas colecciones. En particular, `totalPorCiudad` puede guardar un valor por cada ciudad distinta y `topProductosPorValor` necesita estructuras proporcionales a la cantidad de productos distintos; ninguna de las dos tiene espacio constante en el peor caso.

## Decisión de implementación para `totalCiudad`

Dejo `totalCiudadUnaPasada` como la opción operativa recomendada para consultas por ciudad: ambas versiones tienen tiempo `O(n)`, pero la de una pasada usa espacio adicional `O(1)` y no crea arreglos temporales. Mantengo `totalCiudadCadena` disponible como versión de referencia didáctica, porque sus pasos (`map`, `filter`, `map`, `reduce`) hacen explícita la transformación y son fáciles de leer. La elección favorece recursos para el uso normal sin perder la comparación pedagógica.

## Revisión del informe

**Observación del revisor independiente:** no encontró problemas significativos en las complejidades, las proyecciones ni el plan de optimización del informe.

**Respuesta:** agradezco la revisión. Mantengo el análisis y las recomendaciones; como precisión para los lectores, el informe indica que la proyección de `topProductosPorValor` usa el catálogo fijo de cinco productos del generador y no representa el peor caso cuando la cantidad de productos distintos crece con `n`.