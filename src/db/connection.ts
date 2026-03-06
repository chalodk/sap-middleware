import { Pool } from 'pg';
import { config } from 'dotenv';
import { logger } from '../utils/logger';

config();

export const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: parseInt(process.env.DB_PORT || '5432', 10),
});

pool.on('error', (err) => {
    logger.error('Error inesperado en el cliente Postgres', err);
});

export const checkDatabaseConnection = async () => {
    try {
        const client = await pool.connect();
        logger.info('Conexión a la base de datos PostgreSQL exitosa.');
        client.release();
    } catch (error) {
        logger.error('Error al conectar a PostgreSQL:', error);
        throw error;
    }
};
