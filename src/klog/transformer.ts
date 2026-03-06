import { SapData } from '../sap/repository';

export const transformSapToKlog = (sapRecords: SapData[]) => {
    return sapRecords.map(record => ({
        externalId: record.ID,
        timestamp: record.FECHA,
        customerId: record.CLIENTE,
        productCode: record.MATERIAL,
        quantity: record.CANTIDAD
    }));
};
