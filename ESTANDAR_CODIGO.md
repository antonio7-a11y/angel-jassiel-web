# Estándar de código del equipo

## Alcance

Este estándar aplica al sistema de alquileres (PHP, JavaScript, HTML y CSS). Las convenciones se incorporan gradualmente; un cambio nuevo debe respetarlas y no debe reformatear archivos ajenos a su alcance.

## Nombres y formato

- PHP: indentación de 4 espacios, etiquetas `<?php` sin cierre en archivos solo PHP, clases e interfaces en `PascalCase`, métodos y variables en `camelCase`, constantes en `UPPER_SNAKE_CASE`.
- JavaScript: indentación de 4 espacios, `camelCase` para variables y funciones, `PascalCase` para clases, punto y coma al final y comillas simples salvo que una cadena requiera comillas dobles.
- HTML: atributos entre comillas dobles; usar nombres semánticos y etiquetas en minúscula.
- CSS: clases en `kebab-case`; una declaración por línea y propiedades agrupadas por componente.
- Archivos: conservar la convención existente del módulo (`clientes.php`, `clientes.js`); clases PHP nuevas usan un nombre descriptivo en `PascalCase`.
- SQL: palabras clave en mayúsculas, tablas y columnas con los nombres definidos por la base de datos. Los valores externos siempre se enlazan como parámetros.
- Evitar duplicación, funciones largas y comentarios que repitan literalmente el código. Comentar decisiones y restricciones no obvias.

## Git y Pull Requests

- Ramas: `main` protegida; integrar cambios mediante Pull Request hacia `main`.
- Nombres de rama: `feature/<tema>`, `fix/<tema>`, `docs/<tema>` o `test/<tema>`, en minúsculas y con guiones (por ejemplo, `feature/registro-clientes`).
- Commits: imperativo y conciso, con prefijo `feat:`, `fix:`, `docs:`, `test:` o `refactor:`. Ejemplo: `feat: valida datos de clientes`.
- Un PR debe explicar propósito, cambios, pasos de verificación y riesgos; enlazar el issue si existe. No incluir credenciales ni datos personales reales.
- Antes de integrar: revisión de otra persona, pruebas pertinentes, comprobación de seguridad y resolución de comentarios. No aprobar el propio PR.
- Flujo: actualizar la rama desde `main` → crear rama temática → cambios pequeños → ejecutar verificaciones → abrir PR → revisión y correcciones → integrar con squash merge.

## Revisión de seguridad

- Validar y normalizar los datos del servidor; la validación del navegador no es suficiente.
- Usar consultas preparadas para todo dato que llegue del usuario; nunca concatenarlo en SQL.
- No mostrar errores internos, rutas, consultas, trazas ni credenciales al cliente. Registrar detalles solo en un canal privado apropiado.
- Guardar secretos fuera del repositorio y rotar cualquier secreto que se haya publicado.
- Escapar datos al insertarlos en HTML, limitar métodos HTTP y acciones permitidas, y verificar autenticación/autorización para operaciones sensibles.
- Revisar CSRF en operaciones con sesión, manejo de errores, exposición de datos, permisos y dependencias antes de integrar.

## Ejemplo de Pull Request

**Título:** `feat: extrae el registro de clientes a un servicio`

**Descripción:** Se separa la validación del DNI y el celular del acceso a datos para probar reglas sin base de datos. La persistencia usa consultas preparadas y los errores SQL no se envían al cliente.

**Verificación:** `php tests/ClientesServiceTest.php` (PHP CLI requerido).

**Lista previa a integración:** [ ] pruebas ejecutadas · [ ] validación de seguridad revisada · [ ] revisión de otra persona.
