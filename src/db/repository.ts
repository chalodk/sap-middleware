import { pool } from './connection';
import { logger } from '../utils/logger';

export const getLastSyncId = async (entityName: string): Promise<string | null> => {
    const result = await pool.query(
        'SELECT last_sync_id FROM sync_state WHERE entity_name = $1',
        [entityName]
    );
    if (result.rows.length > 0) {
        return result.rows[0].last_sync_id;
    }
    return null;
};

export const updateLastSyncId = async (entityName: string, lastSyncId: string): Promise<void> => {
    await pool.query(
        `INSERT INTO sync_state (entity_name, last_sync_timestamp, last_sync_id) 
     VALUES ($1, NOW(), $2) 
     ON CONFLICT (entity_name) 
     DO UPDATE SET last_sync_timestamp = NOW(), last_sync_id = EXCLUDED.last_sync_id, updated_at = NOW()`,
        [entityName, lastSyncId]
    );
};

export const logSyncEvent = async (entityName: string, status: 'SUCCESS' | 'ERROR', recordsProcessed: number, errorMessage?: string): Promise<void> => {
    try {
        await pool.query(
            `INSERT INTO sync_logs (entity_name, status, records_processed, error_message, finished_at) 
       VALUES ($1, $2, $3, $4, NOW())`,
            [entityName, status, recordsProcessed, errorMessage || null]
        );
    } catch (error) {
        logger.error('Error al guardar log de sincronización en BD:', error);
    }
};
