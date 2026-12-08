# Pluvix Mobile

Aplicación Android de Pluvix para consultar riesgo por lluvias y recibir avisos emergentes.

## Estado de esta iteración

- Interfaz móvil con centro de notificaciones e historial local.
- Pop-up accesible para avisos entrantes.
- Botones de prueba para validar visualmente Precaución y Peligro (son datos ficticios y se identifican como pruebas).
- Integración inicial del plugin Capacitor Push Notifications: permisos Android, registro FCM, recepción y acción al tocar una notificación.
- El registro remoto del token queda condicionado a un endpoint autorizado configurado en `VITE_API_URL`.

## Ejecutar en web

```bash
npm install
npm run dev
```

La vista web solo permite probar permisos/notificación del navegador cuando el navegador los admite. No equivale a push Android con la app cerrada.

## Android y Firebase

1. Crear un proyecto Firebase y registrar la app Android con el applicationId `pe.pluvix.mobile`.
2. Descargar `google-services.json` y colocarlo en `android/app/` (no publicarlo en repositorios públicos).
3. Habilitar Firebase Cloud Messaging.
4. Instalar dependencias y sincronizar Capacitor:

```bash
npm install
npm run android:add # solo si todavía no existe android/
npm run android:sync
npm run android:open
```

5. Compilar y probar en un dispositivo Android real. Android 13+ requiere permiso de notificaciones en tiempo de ejecución.

## Contrato pendiente del backend

La app intenta registrar el token en `POST {VITE_API_URL}/dispositivos/registrar` con JSON:

```json
{ "token": "<FCM registration token>", "platform": "android", "department": "Piura" }
```

Este endpoint aún debe implementarse en API Gateway/Lambda con autenticación, validación del token y persistencia segura. El endpoint y su contrato deben confirmarse antes de producción. No se envían tokens si `VITE_API_URL` no está configurada.

## Límites de esta iteración

La Lambda existente de Pluvix envía correo electrónico; todavía no envía FCM. Para push real cuando la app está en segundo plano/cerrada se necesita configurar Firebase, almacenar tokens y añadir un emisor backend con Firebase Admin SDK / FCM HTTP v1. La credencial de servicio permanece exclusivamente en AWS Secrets Manager o un entorno seguro del backend, nunca en la APK.

Los avisos de prueba no representan lecturas meteorológicas reales ni avisos oficiales. Las alertas operativas deben usar fuentes validadas y los umbrales aprobados por el equipo técnico.
