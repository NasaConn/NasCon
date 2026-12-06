-- ============================================================
-- NasCon seed data
-- Run via: npx supabase db reset  (applies migrations then this file)
-- Safe to run multiple times (ON CONFLICT DO NOTHING).
-- ============================================================

-- ── Institution: IMAP ────────────────────────────────────────────────────────

insert into institutions (id, name, short_name, slug, city, state, is_active)
values (
  '00000000-0000-0000-0000-000000000001',
  'Isa Mustapha Agwai Polytechnic',
  'IMAP',
  'imap',
  'Lafia',
  'Nasarawa',
  true
)
on conflict (id) do nothing;


-- ── Departments: IMAP ────────────────────────────────────────────────────────

insert into departments (institution_id, name) values
  ('00000000-0000-0000-0000-000000000001', 'Computer Science'),
  ('00000000-0000-0000-0000-000000000001', 'Business Administration'),
  ('00000000-0000-0000-0000-000000000001', 'Accountancy'),
  ('00000000-0000-0000-0000-000000000001', 'Mass Communication'),
  ('00000000-0000-0000-0000-000000000001', 'Electrical Engineering'),
  ('00000000-0000-0000-0000-000000000001', 'Civil Engineering'),
  ('00000000-0000-0000-0000-000000000001', 'Mechanical Engineering'),
  ('00000000-0000-0000-0000-000000000001', 'Statistics'),
  ('00000000-0000-0000-0000-000000000001', 'Public Administration'),
  ('00000000-0000-0000-0000-000000000001', 'Banking and Finance'),
  ('00000000-0000-0000-0000-000000000001', 'Marketing'),
  ('00000000-0000-0000-0000-000000000001', 'Office Technology and Management'),
  ('00000000-0000-0000-0000-000000000001', 'Science Laboratory Technology'),
  ('00000000-0000-0000-0000-000000000001', 'Nutrition and Dietetics'),
  ('00000000-0000-0000-0000-000000000001', 'Environmental Health Technology'),
  ('00000000-0000-0000-0000-000000000001', 'Library and Information Science')
on conflict (institution_id, name) do nothing;


-- ── Interests ────────────────────────────────────────────────────────────────

insert into interests (name, category) values
  -- Tech
  ('Coding',          'tech'),
  ('Cybersecurity',   'tech'),
  ('Robotics',        'tech'),
  ('Design',          'tech'),
  ('Gaming',          'tech'),
  -- Arts & Culture
  ('Music',           'arts'),
  ('Dance',           'arts'),
  ('Photography',     'arts'),
  ('Drawing',         'arts'),
  ('Writing',         'arts'),
  ('Poetry',          'arts'),
  ('Film',            'arts'),
  -- Sports & Fitness
  ('Football',        'sports'),
  ('Basketball',      'sports'),
  ('Volleyball',      'sports'),
  ('Athletics',       'sports'),
  ('Gym',             'sports'),
  ('Chess',           'sports'),
  -- Faith & Values
  ('Christianity',    'faith'),
  ('Islam',           'faith'),
  ('Spirituality',    'faith'),
  ('Volunteering',    'faith'),
  -- Lifestyle
  ('Cooking',         'lifestyle'),
  ('Travelling',      'lifestyle'),
  ('Fashion',         'lifestyle'),
  ('Reading',         'lifestyle'),
  ('Entrepreneurship','lifestyle'),
  ('Politics',        'lifestyle'),
  ('Nature',          'lifestyle'),
  ('Movies',          'lifestyle')
on conflict (name) do nothing;
