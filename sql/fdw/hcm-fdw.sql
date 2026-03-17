CREATE EXTENSION IF NOT EXISTS postgres_fdw;

DROP SERVER IF EXISTS server_hn CASCADE;
DROP SERVER IF EXISTS server_dn CASCADE;
DROP SCHEMA IF EXISTS remote_hn CASCADE;
DROP SCHEMA IF EXISTS remote_dn CASCADE;

CREATE SERVER server_hn FOREIGN DATA WRAPPER postgres_fdw OPTIONS (host 'postgres-hn', port '5432', dbname 'bank_hn');
CREATE SERVER server_dn FOREIGN DATA WRAPPER postgres_fdw OPTIONS (host 'postgres-dn', port '5432', dbname 'bank_dn');

CREATE USER MAPPING FOR CURRENT_USER SERVER server_hn OPTIONS (user 'postgres', password 'postgres');
CREATE USER MAPPING FOR CURRENT_USER SERVER server_dn OPTIONS (user 'postgres', password 'postgres');

CREATE SCHEMA remote_hn;
CREATE SCHEMA remote_dn;

IMPORT FOREIGN SCHEMA public LIMIT TO (chi_nhanh, khach_hang, tai_khoan, giao_dich, nhat_ky_giao_dich_phan_tan)
FROM SERVER server_hn INTO remote_hn;

IMPORT FOREIGN SCHEMA public LIMIT TO (chi_nhanh, khach_hang, tai_khoan, giao_dich, nhat_ky_giao_dich_phan_tan)
FROM SERVER server_dn INTO remote_dn;
