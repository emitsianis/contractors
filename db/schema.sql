/*
 * Payroll database: starts as a copy of the SQL sessions' data, in its own
 * database, so nothing here can break those exercises.
 *
 * (Re)create it any time:   npm run db:reset     (deletes your changes)
 *
 * npm run check uses its own copy, like payroll_test, and recreates it every time,
 * so the checks never touch the data you see in the app.
 */

\if :{?db} \else \set db payroll \endif

\set ON_ERROR_STOP on
\set QUIET on
DROP DATABASE IF EXISTS :db WITH (FORCE);
CREATE DATABASE :db;
\c :db

CREATE TABLE companies (
  id      int PRIMARY KEY,
  name    text NOT NULL,
  country char(2) NOT NULL          -- ISO code: US, DE, GR, GB
);

CREATE TABLE contractors (
  id         int PRIMARY KEY,
  company_id int NOT NULL REFERENCES companies,
  full_name  text NOT NULL,
  email      text,                   -- can be NULL (missing)
  country    char(2) NOT NULL,
  joined_on  date NOT NULL
);

CREATE TABLE contracts (
  id            int PRIMARY KEY,
  contractor_id int NOT NULL REFERENCES contractors,
  title         text NOT NULL,
  monthly_rate  numeric(10, 2) NOT NULL,
  currency      char(3) NOT NULL,
  start_date    date NOT NULL,
  end_date      date                -- NULL = still active
);

CREATE TABLE
  payroll_runs (
    id int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    month text NOT NULL UNIQUE
  );

CREATE TABLE payments (
  id          int PRIMARY KEY,
  contract_id int NOT NULL REFERENCES contracts,
  amount      numeric(10, 2) NOT NULL,
  currency    char(3) NOT NULL,
  paid_on     date NOT NULL,
  status      text NOT NULL CHECK (status IN ('paid', 'pending', 'failed'))
);

INSERT INTO companies VALUES
  (1, 'Acme Corp',    'US'),
  (2, 'Northwind',    'DE'),
  (3, 'Olympus Labs', 'GR'),
  (4, 'Kite Studio',  'GB');   -- has no contractors yet

INSERT INTO contractors VALUES
  ( 1, 1, 'Maria Papadopoulou', 'maria@mail.gr',      'GR', '2025-03-10'),
  ( 2, 1, 'John Carter',        'john@mail.com',      'US', '2024-11-02'),
  ( 3, 1, 'Ana Silva',          'ana@mail.pt',        'PT', '2026-02-15'),
  ( 4, 2, 'Lukas Weber',        'lukas@mail.de',      'DE', '2025-07-01'),
  ( 5, 2, 'Nikos Georgiou',     NULL,                 'GR', '2026-04-20'),
  ( 6, 2, 'Priya Sharma',       'priya@mail.in',      'IN', '2025-01-12'),
  ( 7, 2, 'Tomasz Nowak',       'tomasz@mail.pl',     'PL', '2026-06-03'),
  ( 8, 3, 'Eleni Nikolaou',     'eleni@mail.gr',      'GR', '2024-09-30'),
  ( 9, 3, 'Joao Pereira',       'joao@mail.pt',       'PT', '2025-10-05'),
  (10, 3, 'Sofia Andreou',      NULL,                 'GR', '2026-01-08'),
  (11, 3, 'Daniel Costa',       'daniel@mail.br',     'BR', '2026-09-14'),
  (12, 1, 'Hannah Schmidt',     'hannah@mail.de',     'DE', '2026-11-01');  -- no contract yet

INSERT INTO contracts VALUES
  ( 1,  1, 'Frontend Engineer',   4200.00, 'EUR', '2025-03-10', NULL),
  ( 2,  2, 'Backend Engineer',    7500.00, 'USD', '2024-11-02', NULL),
  ( 3,  3, 'Product Designer',    3800.00, 'EUR', '2026-02-15', NULL),
  ( 4,  4, 'Data Engineer',       5200.00, 'EUR', '2025-07-01', '2026-06-30'),
  ( 5,  4, 'Senior Data Engineer',6100.00, 'EUR', '2026-07-01', NULL),
  ( 6,  5, 'QA Engineer',         3100.00, 'EUR', '2026-04-20', NULL),
  ( 7,  6, 'Mobile Developer',    3900.00, 'USD', '2025-01-12', '2026-01-11'),
  ( 8,  7, 'DevOps Engineer',     4800.00, 'EUR', '2026-06-03', NULL),
  ( 9,  8, 'Engineering Manager', 6800.00, 'EUR', '2024-09-30', NULL),
  (10,  9, 'Frontend Engineer',   3600.00, 'EUR', '2025-10-05', NULL),
  (11, 10, 'Technical Writer',    2700.00, 'EUR', '2026-01-08', NULL),
  (12, 11, 'Backend Engineer',    4100.00, 'USD', '2026-09-14', NULL);

INSERT INTO payments VALUES
  -- September 2026
  ( 1,  1, 4200.00, 'EUR', '2026-09-30', 'paid'),
  ( 2,  2, 7500.00, 'USD', '2026-09-30', 'paid'),
  ( 3,  3, 3800.00, 'EUR', '2026-09-30', 'paid'),
  ( 4,  5, 6100.00, 'EUR', '2026-09-30', 'paid'),
  ( 5,  6, 3100.00, 'EUR', '2026-09-30', 'failed'),
  ( 6,  6, 3100.00, 'EUR', '2026-10-02', 'paid'),     -- retry of the failed one
  ( 7,  8, 4800.00, 'EUR', '2026-09-30', 'paid'),
  ( 8,  9, 6800.00, 'EUR', '2026-09-30', 'paid'),
  ( 9, 10, 3600.00, 'EUR', '2026-09-30', 'paid'),
  (10, 11, 2700.00, 'EUR', '2026-09-30', 'paid'),
  -- October 2026
  (11,  1, 4200.00, 'EUR', '2026-10-31', 'paid'),
  (12,  2, 7500.00, 'USD', '2026-10-31', 'paid'),
  (13,  3, 3800.00, 'EUR', '2026-10-31', 'paid'),
  (14,  5, 6100.00, 'EUR', '2026-10-31', 'paid'),
  (15,  6, 3100.00, 'EUR', '2026-10-31', 'paid'),
  (16,  8, 4800.00, 'EUR', '2026-10-31', 'paid'),
  (17,  9, 6800.00, 'EUR', '2026-10-31', 'paid'),
  (18, 10, 3600.00, 'EUR', '2026-10-31', 'paid'),
  (19, 11, 2700.00, 'EUR', '2026-10-31', 'paid'),
  (20, 12, 1890.00, 'USD', '2026-10-31', 'paid'),     -- partial first month
  (21,  9,  950.00, 'EUR', '2026-10-15', 'paid'),     -- bonus
  -- November 2026
  (22,  1, 4200.00, 'EUR', '2026-11-30', 'paid'),
  (23,  2, 7500.00, 'USD', '2026-11-30', 'paid'),
  (24,  3, 3800.00, 'EUR', '2026-11-30', 'pending'),
  (25,  5, 6100.00, 'EUR', '2026-11-30', 'paid'),
  (26,  6, 3100.00, 'EUR', '2026-11-30', 'paid'),
  (27,  8, 4800.00, 'EUR', '2026-11-30', 'failed'),
  (28,  9, 6800.00, 'EUR', '2026-11-30', 'paid'),
  (29, 10, 3600.00, 'EUR', '2026-11-30', 'pending'),
  (30, 11, 2700.00, 'EUR', '2026-11-30', 'paid'),
  (31, 12, 4100.00, 'USD', '2026-11-30', 'paid');

-- New contracts get the next id by themselves, starting after the ones above.
ALTER TABLE contracts
ALTER COLUMN id
ADD GENERATED BY DEFAULT AS IDENTITY (
  START
  WITH
    13
);

ALTER TABLE payments
ALTER COLUMN id
ADD GENERATED BY DEFAULT AS IDENTITY (
  START
  WITH
    32
);

INSERT INTO
  payroll_runs (month)
VALUES
  ('2026-09'),
  ('2026-10'),
  ('2026-11');

ALTER TABLE payments
ADD COLUMN payroll_run_id int REFERENCES payroll_runs;

-- The app logs in as its own user, which can read and change rows but not
-- drop or alter tables.
DO $$ BEGIN
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'payroll_app') THEN
    CREATE ROLE payroll_app LOGIN PASSWORD 'payroll_dev';
  END IF;
END $$;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO payroll_app;

\echo :db 'database ready: 4 companies, 12 contractors, 12 contracts, 31 payments'
