-- Barbershop aplikacija
-- Dinamične spletne rešitve

DROP DATABASE IF EXISTS barbershop;
DROP ROLE IF EXISTS barber;

CREATE ROLE barber LOGIN PASSWORD 'barber_2026';

CREATE DATABASE barbershop OWNER barber;

GRANT CONNECT ON DATABASE barbershop TO barber;
GRANT ALL PRIVILEGES ON DATABASE barbershop TO barber;

SELECT *
FROM pg_database
WHERE datname = 'barbershop';

SELECT rolname
FROM pg_roles
WHERE rolname = 'barber';