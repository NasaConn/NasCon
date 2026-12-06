-- ============================================================
-- Migration 001 — Enable PostgreSQL extensions
-- ============================================================
-- Run order: 1 (must run before any table that uses uuid_generate_v4())
-- Idempotent: yes (IF NOT EXISTS)

-- UUID generation
create extension if not exists "uuid-ossp" with schema extensions;

-- Cryptographic functions (used by webhook signature verification helpers)
create extension if not exists "pgcrypto" with schema extensions;

-- pg_stat_statements for query performance monitoring (optional, safe to skip)
-- create extension if not exists "pg_stat_statements";
