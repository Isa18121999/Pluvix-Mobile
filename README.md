# Pluvix Mobile

Aplicación móvil Android para consultar información de lluvias y recibir alertas tempranas en el Perú.

## Objetivo

Llevar las funciones de la plataforma web Pluvix a una experiencia móvil, priorizando las notificaciones push y el acceso rápido a información de riesgo por departamento.

## Estado del proyecto

**Fase inicial — estructura y arquitectura.** Este repositorio todavía no contiene una APK ni una aplicación compilada.

## Funcionalidades previstas

- Panel móvil con estado de lluvia y nivel de riesgo.
- Consulta de datos meteorológicos y estaciones disponibles en la plataforma.
- Mapa y selección de departamentos.
- Centro de alertas e historial de notificaciones.
- Notificaciones push Android mediante Firebase Cloud Messaging (FCM), incluso cuando la aplicación esté en segundo plano o cerrada, sujeto a permisos, conexión y configuración del servicio.
- Preferencias para recibir alertas por departamento o para todo el Perú.
- Recomendaciones de seguridad asociadas al nivel de riesgo.

## Arquitectura propuesta

- **Aplicación:** React + TypeScript + Vite, empaquetada para Android con Capacitor.
- **Datos meteorológicos:** integración con los servicios utilizados por la plataforma Pluvix original, previa validación de sus endpoints y condiciones de uso.
- **Notificaciones:** Firebase Cloud Messaging y un backend autorizado para enviar mensajes push.
- **Backend existente:** evaluar la reutilización de AWS Lambda, EventBridge, API Gateway y DynamoDB del proyecto original, sin almacenar secretos en el cliente móvil.

## Repositorio de referencia

La plataforma web de referencia es [Alex-Perales/pluvix](https://github.com/Alex-Perales/pluvix). Se revisó su estructura y documentación para planificar la adaptación móvil.

**Importante sobre licencias:** el repositorio de referencia no muestra una licencia de código abierta. Por ello, este proyecto no copia ni redistribuye su código fuente, recursos gráficos o contenido. Antes de portar componentes existentes se debe obtener autorización del titular o confirmar la licencia aplicable. La integración con sus servicios también requiere autorización y credenciales propias.

## Desarrollo local (cuando se incorpore el código)

Se documentarán aquí los requisitos exactos, comandos de instalación, configuración de Firebase y generación de APK cuando la primera versión ejecutable esté implementada.

## Seguridad

- No subir claves privadas, contraseñas SMTP, tokens de AWS ni archivos `.env`.
- Usar variables de entorno y secretos del entorno de despliegue.
- Solicitar permisos de notificaciones y ubicación de forma explícita.
- Mostrar la fecha y hora de actualización de los datos meteorológicos.

## Hoja de ruta

1. Crear la base móvil y navegación adaptable.
2. Integrar datos meteorológicos y mapa.
3. Implementar preferencias de alertas.
4. Configurar FCM y el backend de notificaciones.
5. Probar en un dispositivo Android real y generar APK de prueba.


## Infraestructura AWS de referencia

La configuración recuperada del proyecto Pluvix original está documentada en [docs/AWS_EXISTING_SETUP.md](docs/AWS_EXISTING_SETUP.md). Incluye Lambda, API Gateway HTTP API, DynamoDB, S3, EventBridge Scheduler, variables de entorno y permisos IAM identificados en el código. No contiene credenciales ni confirma los IDs reales de recursos desplegados.

