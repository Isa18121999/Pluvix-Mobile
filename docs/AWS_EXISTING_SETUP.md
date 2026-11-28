# Configuración AWS recuperada de Pluvix

Este documento resume la infraestructura descrita por el repositorio de referencia `Alex-Perales/pluvix` y los valores que se pueden comprobar en su código. Es una guía de adaptación para `Pluvix-Mobile`, no una exportación de una cuenta AWS ni una confirmación de que los recursos sigan desplegados.

## 1. Región y servicios

| Elemento | Configuración identificada |
|---|---|
| Región predeterminada | `us-east-1` (el código usa `process.env.AWS_REGION ?? 'us-east-1'`) |
| Runtime Lambda | Node.js 20 o superior |
| API | API Gateway **HTTP API** |
| Funciones | Noticias, suscripciones y revisión programada de alertas |
| Base de datos | DynamoDB, tabla propuesta `pluvix-suscriptores` |
| Estado de alertas | Objeto `estado-alertas.json` en un bucket S3 |
| Programación | EventBridge Scheduler, ejemplo `rate(15 minutes)` |
| Meteorología | Open-Meteo, llamada desde Lambda y desde el cliente |
| Correo | Gmail SMTP con Nodemailer; no Amazon SES |

Los nombres exactos de los recursos desplegados (IDs de API, nombres reales de Lambdas y bucket S3) no aparecen en el repositorio fuente.

## 2. Funciones Lambda y rutas

| Función lógica | Handler | Rutas / activación |
|---|---|---|
| Noticias | `index.handler` desde `api/noticias.ts` | `GET /noticias`, `GET /nota?url=...` |
| Suscripciones | `index.handler` desde `api/suscripciones.ts` | `POST /suscribir`, `GET /confirmar`, `GET /baja` |
| Alertas | `index.handler` desde `api/alertas.ts` | EventBridge Scheduler cada 15 minutos; no es una ruta HTTP |

API Gateway debe integrar las rutas HTTP con la Lambda correspondiente. El código de la referencia admite el formato de evento HTTP API con `rawPath`, `requestContext.http.method` y `queryStringParameters`.

## 3. Variables de entorno recuperadas

### Lambda de noticias

No requiere variables de AWS específicas en el código revisado. Su función consulta fuentes públicas de gob.pe.

### Lambda de suscripciones

```dotenv
AWS_REGION=us-east-1
SUSCRIPTORES_TABLE=pluvix-suscriptores
GMAIL_USER=<cuenta-de-correo>
GMAIL_APP_PASSWORD=<secreto-no-compartir>
API_URL=<url-base-api-gateway>
PAGE_URL=<url-publica-de-pluvix>
```

### Lambda de alertas

```dotenv
AWS_REGION=us-east-1
STATE_BUCKET=<nombre-real-del-bucket>
SUSCRIPTORES_TABLE=pluvix-suscriptores
GMAIL_USER=<cuenta-de-correo>
GMAIL_APP_PASSWORD=<secreto-no-compartir>
API_URL=<url-base-api-gateway>
PAGE_URL=<url-publica-de-pluvix>
```

La contraseña Gmail debe ser una contraseña de aplicación, no la contraseña normal de la cuenta. El README original documenta la cuenta de correo de Pluvix, pero no se copia ningún secreto ni se incluye en este repositorio.

### Cliente móvil

Cuando la API real esté confirmada, el cliente puede recibir la URL pública mediante una variable de compilación, por ejemplo:

```dotenv
VITE_API_URL=<url-base-api-gateway>
```

No se debe poner en la app móvil ninguna clave privada de AWS, contraseña SMTP, secreto de Firebase Admin ni credencial IAM.

## 4. DynamoDB

La tabla descrita por el proyecto es `pluvix-suscriptores`:

- Clave de partición: `email` (String).
- Atributos de aplicación: `estado` (`pendiente` o `confirmado`), `token`, `creadoEn` y `confirmadoEn`.
- La suscripción se activa solo después de confirmar el enlace enviado por correo.
- La Lambda de alertas consulta los suscriptores confirmados.

El código utiliza operaciones Get, Put, Update, Delete y Scan. Para producción conviene limitar los permisos a esta tabla concreta y revisar la paginación del Scan si la cantidad de suscriptores crece.

## 5. S3 y EventBridge

- S3 almacena el objeto `estado-alertas.json`, con el último nivel notificado por estación para evitar reenviar el mismo aviso en cada ejecución.
- La Lambda de alertas necesita `s3:GetObject` y `s3:PutObject` sobre ese objeto o bucket.
- EventBridge Scheduler puede invocar la Lambda con una programación como `rate(15 minutes)`.
- La Lambda compara el nivel actual con el nivel previo y envía correo cuando una estación entra o escala a un nivel de alerta.

## 6. Permisos IAM que se desprenden del código

El rol de ejecución de las Lambdas debe incluir escritura de logs de CloudWatch. Además:

- Noticias: permisos básicos de ejecución y logs.
- Suscripciones: `dynamodb:GetItem`, `PutItem`, `UpdateItem`, `DeleteItem` y acceso SMTP saliente para Gmail.
- Alertas: `dynamodb:Scan`, `s3:GetObject`, `s3:PutObject` y acceso SMTP saliente para Gmail.
- EventBridge Scheduler necesita permiso para invocar la Lambda de alertas.

El README de referencia menciona un rol de laboratorio tipo `LabRole`; no se debe asumir que ese rol existe en la cuenta AWS actual. Verificar el rol asignado en cada función antes de desplegar.

## 7. Umbrales meteorológicos recuperados

El código fuente define acumulados de precipitación de 24 horas:

- Precaución / nivel medio: desde 15 mm inclusive.
- Peligro / nivel alto: más de 35 mm.
- Por debajo de 15 mm: nivel bajo.

La consulta meteorológica usa Open-Meteo y actualiza las lecturas aproximadamente cada 15 minutos. Estos umbrales son los valores actuales del código fuente consultado; deben validarse con el criterio técnico y las fuentes oficiales antes de usarlos como alertas operativas.

## 8. Importante: correo actual vs. notificación push móvil

La plataforma original implementa alertas por **correo electrónico**. En los archivos revisados no aparece Firebase Cloud Messaging (FCM), registro de tokens de dispositivos ni envío push a Android.

Para las alertas emergentes de Pluvix Mobile se debe añadir un flujo adicional:

1. Android obtiene el token FCM del dispositivo.
2. La app registra ese token en un endpoint autenticado de API Gateway.
3. AWS almacena la relación entre usuario/dispositivo, token y departamentos seleccionados.
4. La Lambda programada detecta el evento y envía push mediante Firebase Admin SDK / FCM HTTP v1.
5. La app muestra la notificación y permite abrir el detalle de la alerta.

La credencial de servicio de Firebase Admin debe permanecer en AWS (idealmente Secrets Manager o un mecanismo seguro equivalente), nunca en el APK ni en el repositorio. El sistema de correo existente puede mantenerse en paralelo.

## 9. Lo que falta verificar en la cuenta AWS real

- Región efectiva de los recursos.
- URL de invocación y stage de API Gateway.
- Nombres y ARNs reales de las tres Lambdas.
- Nombre real del bucket S3 y tabla DynamoDB.
- Rol IAM asignado a cada Lambda y permisos de EventBridge.
- Variables de entorno ya configuradas en AWS.
- Estado de despliegue y logs recientes en CloudWatch.

No se incluyen claves, contraseñas, tokens, account IDs ni ARNs porque no están publicados en el código fuente revisado. No subir archivos `.env` con valores reales a GitHub.
