-- Archivo de inicialización de la base de datos (Ejecutar en la DB)
-- Contiene las tablas de estado de sincronización y logs

CREATE TABLE IF NOT EXISTS sync_state (
    id SERIAL PRIMARY KEY,
    entity_name VARCHAR(100) UNIQUE NOT NULL,
    last_sync_timestamp TIMESTAMP NOT NULL,
    last_sync_id VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS sync_logs (
    id SERIAL PRIMARY KEY,
    entity_name VARCHAR(100) NOT NULL,
    status VARCHAR(50) NOT NULL, -- 'SUCCESS', 'ERROR'
    records_processed INT DEFAULT 0,
    error_message TEXT,
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    finished_at TIMESTAMP
);

CREATE INDEX idx_sync_state_entity ON sync_state(entity_name);
CREATE INDEX idx_sync_logs_status ON sync_logs(status);
