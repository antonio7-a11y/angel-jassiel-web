# Revisión de seguridad del módulo de clientes

**Alcance:** revisión estática del flujo de registro y de los archivos agregados en este entregable. No sustituye una auditoría de despliegue.

| Control | Resultado | Evidencia / acción |
|---|---|---|
| Validación del lado servidor | Conforme | `ClientesService` exige DNI de 8 dígitos, nombre y celular opcional de 9 dígitos. |
| SQL parametrizado | Conforme | `ClientesRepository` enlaza DNI y campos de registro con `bind_param`; no concatena entradas en SQL. |
| Secretos | Pendiente de corregir en el repositorio preexistente | `php/conexion.php` contiene credenciales en texto plano. Usar variables de entorno o configuración local ignorada por Git; rotar la contraseña si es real. |
| Autorización | Conforme en módulos de gestión | Las páginas administrativas consultan la sesión PHP antes de mostrarse; los endpoints de gestión requieren `id_usuario` en sesión. El listado público de prendas expone solo las disponibles. |
| CSRF | Pendiente de verificar | Si el endpoint usa cookies de sesión en producción, añadir token CSRF y comprobarlo antes de registrar. |
| Errores | Mejorado en persistencia nueva | El repositorio expone mensajes genéricos; no devuelve al navegador errores SQL internos. |
| DNI duplicado concurrente | Requiere protección de base de datos | Mantener índice `UNIQUE` sobre `cliente.dni`; la consulta previa mejora el mensaje, pero no evita una carrera entre solicitudes. Capturar el conflicto de unicidad con respuesta genérica. |
| Salida HTML | Verificar en interfaz | Escapar los valores del cliente al renderizar para evitar XSS almacenado. |

## Resultado

La nueva lógica de registro valida datos antes del acceso a persistencia y mantiene las consultas parametrizadas. Antes de integrar en producción, atender los controles pendientes, especialmente secretos, autorización, CSRF y restricción única en la base de datos. El endpoint legado `php/clientes.php` aún conserva su propia implementación; se debe cablear este servicio en una integración revisada antes de sustituir el flujo activo.
