import { getUpdatedRecords } from '../sap/repository';
import { transformSapToKlog } from '../klog/transformer';
import { klogClient } from '../klog/client';
import { getLastSyncId, updateLastSyncId, logSyncEvent } from '../db/repository';
import { logger } from '../utils/logger';

export const runSyncJob = async (viewName: string) => {
    try {
        logger.info(`[SYNC_JOB] Iniciando sincronización para la vista ${viewName}`);

        // 1. Obtener el cursor desde Postgres
        const lastSyncId = await getLastSyncId(viewName);
        logger.debug(`[SYNC_JOB] Último ID sincronizado: ${lastSyncId || 'Ninguno (Inicial)'}`);

        // 2. Extraer de SAP HANA
        const sapRecords = await getUpdatedRecords(viewName, lastSyncId);

        if (sapRecords.length === 0) {
            logger.info(`[SYNC_JOB] No hay nuevos registros para sincronizar en ${viewName}.`);
            await logSyncEvent(viewName, 'SUCCESS', 0);
            return;
        }

        logger.info(`[SYNC_JOB] Se encontraron ${sapRecords.length} registros nuevos.`);

        // 3. Transformación de datos
        const klogPayloads = transformSapToKlog(sapRecords);

        // 4. Enviar a KLog
        await klogClient.sendData(klogPayloads);

        // 5. Actualizar el cursor
        // Asumiendo que el último registro es el que tiene el ID más alto 
        // y los registros ya vienen ordenados (ORDER BY ID ASC en repository.ts)
        const newLastSyncId = sapRecords[sapRecords.length - 1].ID;
        await updateLastSyncId(viewName, newLastSyncId);

        // 6. Registrar Auditoría
        await logSyncEvent(viewName, 'SUCCESS', sapRecords.length);

        logger.info(`[SYNC_JOB] Sincronización finalizada exitosamente. Nuevo cursor: ${newLastSyncId}`);
    } catch (error) {
        logger.error(`[SYNC_JOB] Error severo durante la sincronización de ${viewName}:`, error);
        await logSyncEvent(viewName, 'ERROR', 0, String(error));
    }
};
