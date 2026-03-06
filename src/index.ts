import { config } from 'dotenv';
import cron from 'node-cron';
import { logger } from './utils/logger';
import { checkDatabaseConnection } from './db/connection';
import { runSyncJob } from './sync/sync_job';

// Cargar variables de entorno
config();

const VIEW_TO_SYNC = process.env.SAP_VIEW_NAME || 'V_KLOG_EXPORT';

const bootstrap = async () => {
    try {
        logger.info('Iniciando Middleware SAP-KLog...');

        // Verificar conexión a DB local
        await checkDatabaseConnection();

        // Ejemplo de Cron Job programado
        const cronExpression = process.env.SYNC_CRON || '*/15 * * * *';

        cron.schedule(cronExpression, async () => {
            logger.info('Iniciando ciclo de sincronización SAP -> KLog');
            try {
                await runSyncJob(VIEW_TO_SYNC);
            } catch (error) {
                logger.error(`Error no controlado en la sincronización: ${error}`);
            }
        });

        logger.info(`Job programado con la expresión cron: ${cronExpression}`);
    } catch (error) {
        logger.error('Error fatal inicializando la aplicación:', error);
        process.exit(1);
    }
};

bootstrap();
