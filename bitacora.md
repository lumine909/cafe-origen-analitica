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