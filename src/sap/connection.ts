import hana from '@sap/hana-client';
import { logger } from '../utils/logger';
import { config } from 'dotenv';

config();

const connOptions = {
    serverNode: `${process.env.SAP_HOST}:${process.env.SAP_PORT}`,
    uid: process.env.SAP_USER,
    pwd: process.env.SAP_PASSWORD,
};

const connection = hana.createConnection();

export const connectToHana = (): Promise<hana.Connection> => {
    return new Promise((resolve, reject) => {
        if (connection.state() === 'connected') {
            return resolve(connection);
        }
        connection.connect(connOptions, (err) => {
            if (err) {
                logger.error(`Error conectando a SAP HANA: ${err.message}`);
                return reject(err);
            }
            logger.info('Conectado a SAP HANA exitosamente.');
            resolve(connection);
        });
    });
};

export const disconnectFromHana = (): Promise<void> => {
    return new Promise((resolve, reject) => {
        if (connection.state() === 'disconnected') {
            return resolve();
        }
        connection.disconnect((err) => {
            if (err) {
                logger.error(`Error desconectando de SAP HANA: ${err.message}`);
                return reject(err);
            }
            logger.info('Desconectado de SAP HANA.');
            resolve();
        });
    });
};

export const executeQuery = (query: string, params: any[] = []): Promise<any[]> => {
    return new Promise(async (resolve, reject) => {
        try {
            const conn = await connectToHana();
            conn.exec(query, params, (err, rows) => {
                if (err) {
                    logger.error(`Error ejecutando query en SAP HANA: ${err.message} - Query: ${query}`);
                    return reject(err);
                }
                resolve(rows as any[]);
            });
        } catch (error) {
            reject(error);
        }
    });
};
