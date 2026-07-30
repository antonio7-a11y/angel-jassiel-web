ALTER TABLE prenda
    MODIFY tipo ENUM('TERNO', 'VESTIDO', 'CALZADO', 'JOYA', 'DECORACION') NOT NULL;

SET @agregar_imagen_url = IF(
    EXISTS(
        SELECT 1
        FROM information_schema.COLUMNS
        WHERE TABLE_SCHEMA = DATABASE()
          AND TABLE_NAME = 'prenda'
          AND COLUMN_NAME = 'imagen_url'
    ),
    'SELECT 1',
    'ALTER TABLE prenda ADD COLUMN imagen_url VARCHAR(2048) NULL AFTER precio_alquiler'
);

PREPARE migracion FROM @agregar_imagen_url;
EXECUTE migracion;
DEALLOCATE PREPARE migracion;
