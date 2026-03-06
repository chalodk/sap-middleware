# Middleware SAP HANA a KLog

Middleware desarrollado en Node.js y TypeScript que sincroniza de forma incremental datos desde una vista de SAP HANA y los despacha mediante API REST a KLog.co.

## Requisitos Previos (VM Linux)

- [Docker](https://docs.docker.com/engine/install/)
- [Docker Compose](https://docs.docker.com/compose/install/)

## Estructura

El sistema consta de 2 contenedores:
1. **app**: El script Node.js principal, conteniendo un Cron Job programado que ejecuta la sincronización.
2. **db**: Instancia de PostgreSQL persistente local para registrar la auditoría de cada carga y guardar el "cursor" (último registro enviado) y así realizar extracciones incrementales de SAP.

## Configuración y Despliegue

1. Clonar este repositorio en la VM.
2. Copiar el archivo de variables de entorno de ejemplo y rellenarlo con valores reales:
   ```bash
   cp .env.example .env
   # Editar .env con nano/vim y colocar accesos a SAP, KLog y configuración del Cron
   ```
3. Levantar los contenedores en segundo plano:
   ```bash
   docker-compose up -d --build
   ```
4. Verificar logs de ejecución:
   ```bash
   docker-compose logs -f app
   ```

## Mantenimiento

- **Base de datos local:** PostgreSQL se inicializa automáticamente ejecutando el script `src/db/init.sql` al ser creado por primera vez.
- **Auditoría:** Se guardan registros en la tabla `sync_logs` y los cursores en `sync_state`.
- **Logs de aplicación:** Winston genera de forma automática los archivos `ogs/error.log` y `logs/combined.log` dentro del volumen (o en consola).

---
*Desarrollado para Granotec.*
