import axios, { AxiosInstance } from 'axios';
import { logger } from '../utils/logger';

interface KLogPayload {
    externalId: string;
    timestamp: string;
    customerId: string;
    productCode: string;
    quantity: number;
}

class KLogClient {
    private api: AxiosInstance;

    constructor() {
        this.api = axios.create({
            baseURL: process.env.KLOG_API_URL,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${process.env.KLOG_API_KEY}`,
            },
            timeout: 10000,
        });

        // Interceptor para logs
        this.api.interceptors.response.use(
            (response) => response,
            (error) => {
                logger.error(`Error en API KLog [${error.response?.status}]: ${error.message}`);
                return Promise.reject(error);
            }
        );
    }

    async sendData(payloads: KLogPayload[]) {
        try {
            if (payloads.length === 0) return;

            const response = await this.api.post('/endpoint/data', { data: payloads });
            logger.info(`Enviados ${payloads.length} registros a KLog exitosamente.`);
            return response.data;
        } catch (error) {
            logger.error('Fallo al enviar datos a KLog.', error);
            throw error;
        }
    }
}

export const klogClient = new KLogClient();
