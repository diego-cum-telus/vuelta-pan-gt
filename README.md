# Vuelta Pan

Conciliar bandejas y producto devuelto por punto de venta al terminar una ruta de pan. Aplicación de práctica en español de Guatemala con React Native y Expo para Android, iOS y web.

<p><img src="docs/inicio.png" width="245" alt="Inicio de Vuelta Pan"/> &nbsp; <img src="docs/resultado.png" width="245" alt="Resultado guardado de la operación"/></p>

## Probá el recorrido

Liquidá Ruta del Lago con 98 unidades vendidas, 18 devueltas y cuatro dañadas. El pan cuadra pero solo volvieron nueve de diez bandejas. Revisá el pendiente.

El resultado de la demostración incluye **1 bandeja pendiente**. Podés agregar otro registro, modificar los valores del formulario y revisar el cálculo antes de confirmar. La flecha de la barra superior deshace la última operación, incluso tras recargar. El menú de tres puntos permite restaurar los datos de ejemplo, previa confirmación.

Cada ruta se concilia una vez. Las bandejas faltantes pueden registrarse después. No hay geolocalización, entregas reales ni manejo de efectivo.

## Desarrollo

Usá Node 24, npm y un emulador o simulador con Expo Go compatible con SDK 54.

```sh
npm ci
npm test
npm start
```

- Elegí `a` para Android o `i` para el simulador de iOS en macOS. Usá `npm run web` para probar en el navegador.
- `npx expo export --platform all` genera los paquetes de Expo. Para publicar en tiendas se necesitan builds nativos, configuración y firma.
- `domain.js` implementa las reglas puras. `Product.js` contiene las pantallas. `App.js` gestiona el almacenamiento, errores y restauración. `ui.js` e `identity.json` definen los componentes y la apariencia.
- Las pruebas en `tests/` incluyen la suite del producto y tres controles de aceptación. Para automatizar la demostración pulsá `open-demo`, `advance` y `confirm` en ese orden.

## Datos y límites

Usá solo datos ficticios. La persistencia local de AsyncStorage no está cifrada. No se envían datos por red desde el flujo del producto. No hay autenticación, pagos, sincronización entre equipos ni copias de seguridad. Antes de usar información real revisá privacidad, permisos, retención y recuperación de datos.

## Autoría

GPT-6.2 Sol mediante un subagente de Codex generó los primeros borradores de las reglas, la interfaz y la suite de dominio. Codex preparó la base compartida de Expo, la integración, los controles de aceptación, la revisión y el formato final. La interfaz y el conteo originales pasaron el recorrido. Se ajustó la prueba de código duplicado para reconocer la mayúscula de la respuesta y se agregaron controles externos.

[Registro de generación](generation.json) con las huellas SHA-256 de los archivos iniciales e integrados. Las capturas de esta guía corresponden a la versión web móvil y usan datos de ejemplo.
