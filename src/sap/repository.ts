import { executeQuery } from './connection';
import { logger } from '../utils/logger';

// Ajustar `SapData` de acuerdo a los campos reales devueltos por la vista
export interface SapData {
    ID: string;
    FECHA: string;
    CLIENTE: string;
    MATERIAL: string;
    CANTIDAD: number;
}

export const getUpdatedRecords = async (viewName: string, lastSyncId: string | null): Promise<SapData[]> => {
    try {
        let query = `SELECT * FROM ${viewName}`; // Asumiendo vista en el default schema
        let params: any[] = [];

        // Ejemplo de lógica incremental básica (asumiendo que hay una columna ID creciente)
        if (lastSyncId) {
            query += ` WHERE ID > ? ORDER BY ID ASC`;
            params.push(lastSyncId);
        } else {
            query += ` ORDER BY ID ASC`;
        }

        query += ` LIMIT 100`; // Control de tamaño de lote

        logger.debug(`Ejecutando consulta a SAP: ${query}`);

        // Aquí invocamos la función de ejecución de hana-client
        const records = await executeQuery(query, params);

        return records as SapData[];
    } catch (error) {
        logger.error(`Error obteniendo registros de la vista ${viewName}:`, error);
        throw error;
    }
};
