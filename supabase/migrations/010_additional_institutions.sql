-- ============================================================
-- Migration 010 — Additional Nasarawa State institutions
-- ============================================================

-- ── Institutions ─────────────────────────────────────────────────────────────

insert into institutions (id, name, short_name, slug, city, state, is_active)
values
  (
    '00000000-0000-0000-0000-000000000002',
    'Federal University of Lafia',
    'FULAFIA',
    'fulafia',
    'Lafia',
    'Nasarawa',
    true
  ),
  (
    '00000000-0000-0000-0000-000000000003',
    'Nasarawa State University',
    'NSUK',
    'nsuk',
    'Keffi',
    'Nasarawa',
    true
  ),
  (
    '00000000-0000-0000-0000-000000000004',
    'College of Agriculture Lafia',
    'COA Lafia',
    'coa-lafia',
    'Lafia',
    'Nasarawa',
    true
  ),
  (
    '00000000-0000-0000-0000-000000000005',
    'College of Health Sciences and Technology Lafia',
    'COHST Lafia',
    'cohst-lafia',
    'Lafia',
    'Nasarawa',
    true
  ),
  (
    '00000000-0000-0000-0000-000000000006',
    'College of Nursing Sciences Lafia',
    'CONS Lafia',
    'cons-lafia',
    'Lafia',
    'Nasarawa',
    true
  )
on conflict (id) do nothing;


-- ── Departments: Federal University of Lafia ─────────────────────────────────

insert into departments (institution_id, name) values
  ('00000000-0000-0000-0000-000000000002', 'Computer Science'),
  ('00000000-0000-0000-0000-000000000002', 'Mathematics'),
  ('00000000-0000-0000-0000-000000000002', 'Physics'),
  ('00000000-0000-0000-0000-000000000002', 'Chemistry'),
  ('00000000-0000-0000-0000-000000000002', 'Biology'),
  ('00000000-0000-0000-0000-000000000002', 'Biochemistry'),
  ('00000000-0000-0000-0000-000000000002', 'Microbiology'),
  ('00000000-0000-0000-0000-000000000002', 'Economics'),
  ('00000000-0000-0000-0000-000000000002', 'Political Science'),
  ('00000000-0000-0000-0000-000000000002', 'Sociology'),
  ('00000000-0000-0000-0000-000000000002', 'English and Literary Studies'),
  ('00000000-0000-0000-0000-000000000002', 'History and International Studies'),
  ('00000000-0000-0000-0000-000000000002', 'Mass Communication'),
  ('00000000-0000-0000-0000-000000000002', 'Business Administration'),
  ('00000000-0000-0000-0000-000000000002', 'Accounting'),
  ('00000000-0000-0000-0000-000000000002', 'Civil Engineering'),
  ('00000000-0000-0000-0000-000000000002', 'Electrical Engineering'),
  ('00000000-0000-0000-0000-000000000002', 'Mechanical Engineering'),
  ('00000000-0000-0000-0000-000000000002', 'Agriculture'),
  ('00000000-0000-0000-0000-000000000002', 'Forestry and Wildlife Management')
on conflict (institution_id, name) do nothing;


-- ── Departments: Nasarawa State University, Keffi ────────────────────────────

insert into departments (institution_id, name) values
  ('00000000-0000-0000-0000-000000000003', 'Computer Science'),
  ('00000000-0000-0000-0000-000000000003', 'Mathematics'),
  ('00000000-0000-0000-0000-000000000003', 'Physics'),
  ('00000000-0000-0000-0000-000000000003', 'Chemistry'),
  ('00000000-0000-0000-0000-000000000003', 'Biology'),
  ('00000000-0000-0000-0000-000000000003', 'Biochemistry'),
  ('00000000-0000-0000-0000-000000000003', 'Microbiology'),
  ('00000000-0000-0000-0000-000000000003', 'Economics'),
  ('00000000-0000-0000-0000-000000000003', 'Political Science'),
  ('00000000-0000-0000-0000-000000000003', 'Public Administration'),
  ('00000000-0000-0000-0000-000000000003', 'Business Administration'),
  ('00000000-0000-0000-0000-000000000003', 'Accounting'),
  ('00000000-0000-0000-0000-000000000003', 'Banking and Finance'),
  ('00000000-0000-0000-0000-000000000003', 'Mass Communication'),
  ('00000000-0000-0000-0000-000000000003', 'English and Literary Studies'),
  ('00000000-0000-0000-0000-000000000003', 'History and International Studies'),
  ('00000000-0000-0000-0000-000000000003', 'Law'),
  ('00000000-0000-0000-0000-000000000003', 'Medicine and Surgery'),
  ('00000000-0000-0000-0000-000000000003', 'Nursing Science'),
  ('00000000-0000-0000-0000-000000000003', 'Pharmacy'),
  ('00000000-0000-0000-0000-000000000003', 'Civil Engineering'),
  ('00000000-0000-0000-0000-000000000003', 'Electrical Engineering'),
  ('00000000-0000-0000-0000-000000000003', 'Mechanical Engineering'),
  ('00000000-0000-0000-0000-000000000003', 'Agriculture')
on conflict (institution_id, name) do nothing;


-- ── Departments: College of Agriculture Lafia ────────────────────────────────

insert into departments (institution_id, name) values
  ('00000000-0000-0000-0000-000000000004', 'Crop Production Technology'),
  ('00000000-0000-0000-0000-000000000004', 'Animal Production Technology'),
  ('00000000-0000-0000-0000-000000000004', 'Agricultural Extension and Management'),
  ('00000000-0000-0000-0000-000000000004', 'Soil Science Technology'),
  ('00000000-0000-0000-0000-000000000004', 'Fisheries Technology'),
  ('00000000-0000-0000-0000-000000000004', 'Forestry Technology'),
  ('00000000-0000-0000-0000-000000000004', 'Agricultural Business and Finance')
on conflict (institution_id, name) do nothing;


-- ── Departments: College of Health Sciences and Technology Lafia ─────────────

insert into departments (institution_id, name) values
  ('00000000-0000-0000-0000-000000000005', 'Environmental Health Technology'),
  ('00000000-0000-0000-0000-000000000005', 'Medical Laboratory Science'),
  ('00000000-0000-0000-0000-000000000005', 'Radiography'),
  ('00000000-0000-0000-0000-000000000005', 'Dental Technology'),
  ('00000000-0000-0000-0000-000000000005', 'Health Information Management'),
  ('00000000-0000-0000-0000-000000000005', 'Nutrition and Dietetics'),
  ('00000000-0000-0000-0000-000000000005', 'Physiotherapy Technology'),
  ('00000000-0000-0000-0000-000000000005', 'Community Health')
on conflict (institution_id, name) do nothing;


-- ── Departments: College of Nursing Sciences Lafia ───────────────────────────

insert into departments (institution_id, name) values
  ('00000000-0000-0000-0000-000000000006', 'Nursing Science'),
  ('00000000-0000-0000-0000-000000000006', 'Midwifery'),
  ('00000000-0000-0000-0000-000000000006', 'Community Health Nursing'),
  ('00000000-0000-0000-0000-000000000006', 'Mental Health Nursing'),
  ('00000000-0000-0000-0000-000000000006', 'Paediatric Nursing')
on conflict (institution_id, name) do nothing;
