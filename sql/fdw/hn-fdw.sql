CREATE EXTENSION IF NOT EXISTS postgres_fdw;

DROP SERVER IF EXISTS server_dn CASCADE;
DROP SERVER IF EXISTS server_hcm CASCADE;
DROP SCHEMA IF EXISTS remote_dn CASCADE;
DROP SCHEMA IF EXISTS remote_hcm CASCADE;

CREATE SERVER server_dn FOREIGN DATA WRAPPER postgres_fdw OPTIONS (host 'postgres-dn', port '5432', dbname 'bank_dn');
CREATE SERVER server_hcm FOREIGN DATA WRAPPER postgres_fdw OPTIONS (host 'postgres-hcm', port '5432', dbname 'bank_hcm');

CREATE USER MAPPING FOR CURRENT_USER SERVER server_dn OPTIONS (user 'postgres', password 'postgres');
CREATE USER MAPPING FOR CURRENT_USER SERVER server_hcm OPTIONS (user 'postgres', password 'postgres');

CREATE SCHEMA remote_dn;
CREATE SCHEMA remote_hcm;

IMPORT FOREIGN SCHEMA public LIMIT TO (chi_nhanh, khach_hang, tai_khoan, giao_dich, nhat_ky_giao_dich_phan_tan)
FROM SERVER server_dn INTO remote_dn;

IMPORT FOREIGN SCHEMA public LIMIT TO (chi_nhanh, khach_hang, tai_khoan, giao_dich, nhat_ky_giao_dich_phan_tan)
FROM SERVER server_hcm INTO remote_hcm;
