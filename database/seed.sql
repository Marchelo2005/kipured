-- =============================================================================
-- KipuRed v1.1 - Datos Semilla de Catálogos Técnicos
-- Nota: Los usuarios ADMIN y TECNICO se siembran desde Spring Boot con BCrypt
--       para nunca almacenar contraseñas en texto plano en el repositorio.
-- =============================================================================

INSERT INTO catalogo_materiales (nombre, color_hex, grosor_visual_px, atenuacion_24ghz_db, atenuacion_5ghz_db)
VALUES
    ('Vidrio',           '#38BDF8', 2,  2.00,  3.00),
    ('Madera / Drywall', '#D97706', 3,  3.00,  4.00),
    ('Ladrillo',         '#B91C1C', 4,  8.00, 10.00),
    ('Hormigón armado',  '#374151', 5, 12.00, 15.00)
ON CONFLICT (nombre) DO NOTHING;

INSERT INTO catalogo_aps (marca, modelo, estandar_wifi, potencia_tx_dbm, ganancia_antena_dbi, soporta_24ghz, soporta_5ghz)
VALUES
    ('TP-Link',  'Omada EAP225',     'Wi-Fi 5 (802.11ac)', 20.00, 4.00, TRUE, TRUE),
    ('TP-Link',  'Omada EAP610',     'Wi-Fi 6 (802.11ax)', 20.00, 4.00, TRUE, TRUE),
    ('Ubiquiti', 'UniFi U6-Lite',    'Wi-Fi 6 (802.11ax)', 23.00, 2.80, TRUE, TRUE),
    ('Ubiquiti', 'UniFi U6-Pro',     'Wi-Fi 6 (802.11ax)', 22.00, 4.00, TRUE, TRUE),
    ('Aruba',    'Instant On AP22',  'Wi-Fi 6 (802.11ax)', 21.00, 4.30, TRUE, TRUE)
ON CONFLICT (modelo) DO NOTHING;