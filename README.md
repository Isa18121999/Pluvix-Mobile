# Pluvix Mobile

Aplicación móvil Android de Pluvix. Su objetivo es trasladar al móvil las secciones principales de la plataforma web: monitoreo de lluvia, mapa del Perú, alertas y noticias oficiales, además de cuentas de usuario y notificaciones.

## Funciones implementadas en esta rama

- Pantalla de acceso, registro y recuperación de contraseña con Firebase Authentication (requiere credenciales de proyecto).
- Modo de exploración como invitado mientras se configura el servicio de identidad.
- Consulta de precipitación acumulada de las últimas 24 horas para 25 departamentos mediante Open-Meteo, con actualización cada 15 minutos.
- Mapa interactivo con puntos por departamento y niveles calculados a partir de los umbrales documentados por Pluvix: Precaución desde 15 mm y Peligro por encima de 35 mm.
- Centro de alertas, recomendaciones preventivas e historial local.
- Sección de noticias conectada a GET /noticias del API Pluvix.
- Preferencia local de departamento y perfil.
- Integración inicial con Capacitor Push Notifications para registrar el dispositivo y recibir avisos; el envío remoto requiere configurar Firebase Cloud Messaging y completar el backend.

## Variables de entorno

Copia .env.example a .env.local y completa la configuración de Firebase y API. No subas archivos .env ni credenciales privadas al repositorio.

- VITE_FIREBASE_API_KEY, VITE_FIREBASE_AUTH_DOMAIN, VITE_FIREBASE_PROJECT_ID, VITE_FIREBASE_APP_ID y VITE_FIREBASE_MESSAGING_SENDER_ID: configuración de Firebase Web para Authentication.
- VITE_API_URL: URL base del API Gateway que expone /noticias y, cuando esté implementado, /dispositivos/registrar.

La configuración Firebase del cliente identifica el proyecto, pero no es una credencial de servidor. Configura reglas de seguridad de Firebase Authentication y las reglas de acceso de cualquier base de datos asociada.

## Desarrollo web

```bash
npm install
npm run dev
npm run build
```

La vista web permite revisar las pantallas, el mapa y las notificaciones del navegador cuando el navegador lo admite. No demuestra el funcionamiento de push Android con la app cerrada.

## Preparación Android

1. Instala Node.js y Android Studio.
2. Crea el proyecto Firebase y registra una app Android con el applicationId `pe.pluvix.mobile`.
3. Habilita Email/Password en Firebase Authentication.
4. Habilita Firebase Cloud Messaging y descarga `google-services.json`.
5. Coloca `google-services.json` en `android/app/`; nunca lo publiques en un repositorio público.
6. Genera la plataforma si todavía no existe: `npm run android:add`.
7. Configura el plugin Google Services en Gradle según la guía oficial de Firebase/Capacitor para la versión de Android Gradle Plugin utilizada.
8. Ejecuta `npm run android:sync` y abre Android Studio con `npm run android:open`.
9. Compila y prueba en un teléfono Android físico. Verifica el permiso de notificaciones en Android 13 o superior.

## Backend requerido para push real

La integración cliente intenta enviar el token FCM a:

`POST {VITE_API_URL}/dispositivos/registrar`

JSON esperado:
```json
{ "token": "<FCM token>", "platform": "android", "department": "Lima" }
```

Este endpoint todavía no forma parte del backend existente y no debe considerarse operativo. Antes de producción debe implementarse con autenticación Firebase ID token, validación del usuario, almacenamiento seguro de tokens, eliminación/rotación de tokens inválidos y consentimiento del usuario.

La Lambda existente de Pluvix envía correo; no envía FCM. Se debe ampliar el backend para emitir mensajes mediante Firebase Admin SDK o FCM HTTP v1. La cuenta de servicio de Firebase debe guardarse únicamente en AWS Secrets Manager o un mecanismo seguro del servidor, nunca en el cliente, APK ni repositorio.

## Límites y validación pendiente

- No se ha ejecutado instalación de dependencias, build, pruebas automatizadas ni compilación Android en esta sesión.
- No se ha configurado un proyecto Firebase, API Gateway ni credenciales de despliegue.
- Las noticias dependen de que `VITE_API_URL/noticias` esté disponible.
- Los niveles de riesgo en esta versión son una evaluación de lluvia acumulada con Open-Meteo y umbrales informativos. No equivalen a alertas oficiales emitidas por SENAMHI, INDECI u otra autoridad.
- Los avisos de prueba son ficticios y están identificados como demostración.
- Antes de publicar, deben revisarse accesibilidad, privacidad, permisos, seguridad, atribución cartográfica, políticas de fuentes meteorológicas y pruebas en varios dispositivos.
