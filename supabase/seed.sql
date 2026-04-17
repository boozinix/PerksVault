-- ============================================================
-- Rewards Tracker — Seed Data v3 (12 cards, 76 benefits)
-- Scraped 2026-04-16 from official sites + review sites
-- Run AFTER schema.sql in Supabase SQL Editor
-- ============================================================

-- ============================================================
-- CARDS (12)
-- ============================================================
INSERT INTO cards (id, name, issuer, network, annual_fee, gradient_key, image_path, bank_logo_path, card_type) VALUES
  ('11111111-1111-1111-1111-111111111111', 'The Platinum Card',           'American Express', 'Amex',       695,  'amexPlatinum',   'assets/cards/Amex_platinum.avif',                       'assets/banks/american-express.svg', 'personal'),
  ('22222222-2222-2222-2222-222222222222', 'Sapphire Reserve',            'Chase',            'Visa',       795,  'chaseSapphire',  'assets/cards/Chase_Sapphire_Reserve.png',                'assets/banks/chase.svg',           'personal'),
  ('33333333-3333-3333-3333-333333333333', 'Gold Card',                   'American Express', 'Amex',       325,  'amexGold',       'assets/cards/Amex_Gold.avif',                           'assets/banks/american-express.svg', 'personal'),
  ('44444444-4444-4444-4444-444444444444', 'Venture X',                   'Capital One',      'Visa',       395,  'capitalVenture', 'assets/cards/Capital_One_Venture_X.png',                 'assets/banks/capital-one.svg',      'personal'),
  ('55555555-5555-5555-5555-555555555555', 'Strata Premier',              'Citi',             'Mastercard', 95,   'default',        'assets/cards/Citi_Strata_Premier.png',                   'assets/banks/citi.svg',            'personal'),
  ('66666666-6666-6666-6666-666666666666', 'Sapphire Preferred',          'Chase',            'Visa',       95,   'chaseSapphire',  'assets/cards/Chase_Sapphire_Preferred.png',              'assets/banks/chase.svg',           'personal'),
  ('77777777-7777-7777-7777-777777777777', 'Sapphire Reserve for Business','Chase',           'Visa',       795,  'chaseSapphire',  'assets/cards/Chase_Sapphire_Reserve_for_Business.png',   'assets/banks/chase.svg',           'business'),
  ('88888888-8888-8888-8888-888888888888', 'Venture Business',            'Capital One',      'Visa',       95,   'capitalVenture', 'assets/cards/Capital_One_Venture_X_Business.avif',       'assets/banks/capital-one.svg',      'business'),
  ('99999999-9999-9999-9999-999999999999', 'Strata Elite',                'Citi',             'Mastercard', 595,  'default',        'assets/cards/Citi_Strata_Elite_Credit_Card.png',         'assets/banks/citi.svg',            'personal'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Premium Rewards Elite',       'Bank of America',  'Visa',       550,  'default',        'assets/cards/Bank_of_America_Premium_Rewards.png',       'assets/banks/bank-of-america.svg',  'personal'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Business Platinum Card',      'American Express', 'Amex',       895,  'amexPlatinum',   'assets/cards/Amex_platinum.avif',                       'assets/banks/american-express.svg', 'business'),
  ('cccccccc-cccc-cccc-cccc-cccccccccccc', 'Business Gold Card',          'American Express', 'Amex',       375,  'amexGold',       'assets/cards/Business_Gold_Card_American Expres.avif',   'assets/banks/american-express.svg', 'business')
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  issuer = EXCLUDED.issuer,
  network = EXCLUDED.network,
  annual_fee = EXCLUDED.annual_fee,
  gradient_key = EXCLUDED.gradient_key,
  image_path = EXCLUDED.image_path,
  bank_logo_path = EXCLUDED.bank_logo_path,
  card_type = EXCLUDED.card_type;

-- ============================================================
-- CLEAR OLD BENEFITS (re-seed cleanly)
-- ============================================================
DELETE FROM benefits WHERE card_id IN (
  '11111111-1111-1111-1111-111111111111',
  '22222222-2222-2222-2222-222222222222',
  '33333333-3333-3333-3333-333333333333',
  '44444444-4444-4444-4444-444444444444',
  '55555555-5555-5555-5555-555555555555',
  '66666666-6666-6666-6666-666666666666',
  '77777777-7777-7777-7777-777777777777',
  '88888888-8888-8888-8888-888888888888',
  '99999999-9999-9999-9999-999999999999',
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
  'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
  'cccccccc-cccc-cccc-cccc-cccccccccccc'
);

-- ============================================================
-- 1. AMEX PLATINUM (Personal) — $695/yr — 10 benefits
-- ============================================================
INSERT INTO benefits (card_id, title, description, value, frequency, reset_logic, reset_month, period_years, reminder_default_days, category, sort_order) VALUES
  ('11111111-1111-1111-1111-111111111111', 'Uber Cash',                  '$15/mo ($20 in Dec) for Uber rides and Uber Eats',                          15,    'monthly',      'calendar_month',      NULL, 1, 3,  'travel',        1),
  ('11111111-1111-1111-1111-111111111111', 'Digital Entertainment Credit','$20/mo for Disney+, Hulu, ESPN+, NYT, Peacock',                             20,    'monthly',      'calendar_month',      NULL, 1, 3,  'entertainment', 2),
  ('11111111-1111-1111-1111-111111111111', 'Walmart+ Membership',        '$12.95/mo Walmart+ membership fee credit',                                   12.95, 'monthly',      'calendar_month',      NULL, 1, 3,  'shopping',      3),
  ('11111111-1111-1111-1111-111111111111', 'Saks Fifth Avenue Credit',   '$50 semi-annual Saks credit (Jan–Jun and Jul–Dec)',                           50,    'semi-annual',  'calendar_year',       1,    1, 7,  'shopping',      4),
  ('11111111-1111-1111-1111-111111111111', 'Airline Incidental Credit',  '$200 annual airline fee credit with one selected airline',                    200,   'annual',       'calendar_year',       1,    1, 14, 'travel',        5),
  ('11111111-1111-1111-1111-111111111111', 'Hotel Collection Credit',    '$200 annual hotel credit via Fine Hotels + Resorts or Hotel Collection',      200,   'annual',       'calendar_year',       1,    1, 14, 'hotel',         6),
  ('11111111-1111-1111-1111-111111111111', 'CLEAR Plus Credit',          '$189 annual CLEAR Plus airport biometric security credit',                    189,   'annual',       'account_anniversary', NULL, 1, 30, 'travel',        7),
  ('11111111-1111-1111-1111-111111111111', 'Equinox Credit',             '$25/mo ($300/yr) Equinox gym or Equinox+ digital fitness credit',             25,    'monthly',      'calendar_month',      NULL, 1, 3,  'fitness',       8),
  ('11111111-1111-1111-1111-111111111111', 'Resy Credit',                '$100/yr dining credit at Resy restaurants',                                   100,   'annual',       'calendar_year',       1,    1, 7,  'dining',        9),
  ('11111111-1111-1111-1111-111111111111', 'Global Entry / TSA PreCheck','$120 Global Entry or TSA PreCheck application fee credit',                    120,   'multi-year',   'account_anniversary', NULL, 4, 30, 'travel',       10);

-- ============================================================
-- 2. CHASE SAPPHIRE RESERVE (Personal) — $795/yr — 15 benefits
-- ============================================================
INSERT INTO benefits (card_id, title, description, value, frequency, reset_logic, reset_month, period_years, reminder_default_days, category, sort_order) VALUES
  ('22222222-2222-2222-2222-222222222222', 'Annual Travel Credit',       '$300 automatic statement credit for travel purchases',                       300,   'annual',       'account_anniversary', NULL, 1, 14, 'travel',        1),
  ('22222222-2222-2222-2222-222222222222', 'The Edit Hotel Credit',      'Up to $500/yr ($250/booking × 2) at The Edit hotels, 2-night min',           500,   'annual',       'account_anniversary', NULL, 1, 14, 'hotel',         2),
  ('22222222-2222-2222-2222-222222222222', 'Select Chase Travel Hotels', '$250 credit at IHG/Montage/Pendry/Omni/Virgin hotels, 2-night min',          250,   'annual',       'calendar_year',       1,    1, 14, 'hotel',         3),
  ('22222222-2222-2222-2222-222222222222', 'Annual Dining Credit',       '$300/yr ($150 Jan–Jun + $150 Jul–Dec) via Sapphire Exclusive Tables',        150,   'semi-annual',  'calendar_year',       1,    1, 7,  'dining',        4),
  ('22222222-2222-2222-2222-222222222222', 'StubHub Credit',             '$300/yr ($150 Jan–Jun + $150 Jul–Dec) for StubHub/viagogo, through 12/31/27',150,   'semi-annual',  'calendar_year',       1,    1, 7,  'entertainment', 5),
  ('22222222-2222-2222-2222-222222222222', 'DoorDash DashPass',          'Complimentary 12-month DashPass membership ($120 value)',                     120,   'annual',       'calendar_year',       1,    1, 14, 'dining',        6),
  ('22222222-2222-2222-2222-222222222222', 'DoorDash Restaurant Credit', '$5/mo toward DoorDash restaurant orders ($60/yr)',                            5,     'monthly',      'calendar_month',      NULL, 1, 3,  'dining',        7),
  ('22222222-2222-2222-2222-222222222222', 'DoorDash Non-Restaurant',    '2×$10/mo for DoorDash groceries/retail ($240/yr)',                            20,    'monthly',      'calendar_month',      NULL, 1, 3,  'shopping',      8),
  ('22222222-2222-2222-2222-222222222222', 'Lyft Monthly Credit',        '$10/mo Lyft credit through 9/30/27 ($120/yr)',                                10,    'monthly',      'calendar_month',      NULL, 1, 3,  'travel',        9),
  ('22222222-2222-2222-2222-222222222222', 'Peloton Credit',             '$10/mo Peloton membership credit through 12/31/27 ($120/yr)',                 10,    'monthly',      'calendar_month',      NULL, 1, 3,  'fitness',      10),
  ('22222222-2222-2222-2222-222222222222', 'Apple TV Subscription',      'Complimentary Apple TV subscription through 6/22/27',                         10,    'monthly',      'calendar_month',      NULL, 1, 3,  'entertainment',11),
  ('22222222-2222-2222-2222-222222222222', 'Apple Music Subscription',   'Complimentary Apple Music individual subscription through 6/22/27',           11,    'monthly',      'calendar_month',      NULL, 1, 3,  'entertainment',12),
  ('22222222-2222-2222-2222-222222222222', 'Global Entry/TSA/NEXUS',     '$120 Global Entry/TSA PreCheck/NEXUS fee credit every 4 years',               120,   'multi-year',   'account_anniversary', NULL, 4, 30, 'travel',       13),
  ('22222222-2222-2222-2222-222222222222', 'Sapphire Lounge Access',     'Chase Sapphire Lounges by The Club + 2 guests ($850+ value)',                 0,     'annual',       'account_anniversary', NULL, 1, 30, 'travel',       14),
  ('22222222-2222-2222-2222-222222222222', 'Priority Pass Select',       '1,300+ airport lounges worldwide, 2 complimentary guests',                   0,     'annual',       'account_anniversary', NULL, 1, 30, 'travel',       15);

-- ============================================================
-- 3. AMEX GOLD (Personal) — $325/yr — 2 benefits
-- ============================================================
INSERT INTO benefits (card_id, title, description, value, frequency, reset_logic, reset_month, period_years, reminder_default_days, category, sort_order) VALUES
  ('33333333-3333-3333-3333-333333333333', 'Uber Cash',                  '$10/mo for Uber rides and Uber Eats ($120/yr)',                               10,    'monthly',      'calendar_month',      NULL, 1, 3,  'travel',  1),
  ('33333333-3333-3333-3333-333333333333', 'Dining Credit',              '$10/mo at Grubhub, Cheesecake Factory, Goldbelly, wine.com, Five Guys',      10,    'monthly',      'calendar_month',      NULL, 1, 3,  'dining',  2);

-- ============================================================
-- 4. CAPITAL ONE VENTURE X — $395/yr — 7 benefits
-- ============================================================
INSERT INTO benefits (card_id, title, description, value, frequency, reset_logic, reset_month, period_years, reminder_default_days, category, sort_order) VALUES
  ('44444444-4444-4444-4444-444444444444', 'Annual Travel Credit',       '$300/yr for bookings through Capital One Travel portal',                     300,   'annual',       'account_anniversary', NULL, 1, 14, 'travel',  1),
  ('44444444-4444-4444-4444-444444444444', 'Anniversary Bonus Miles',    '10,000 miles (~$100) every year on card anniversary',                        100,   'annual',       'account_anniversary', NULL, 1, 14, 'travel',  2),
  ('44444444-4444-4444-4444-444444444444', 'Global Entry / TSA PreCheck','$120 Global Entry or TSA PreCheck fee credit every 4 years',                 120,   'multi-year',   'account_anniversary', NULL, 4, 30, 'travel',  3),
  ('44444444-4444-4444-4444-444444444444', 'Capital One Lounge Access',  'Access to Capital One Lounges; guests $45/adult after $75k spend',           0,     'annual',       'account_anniversary', NULL, 1, 30, 'travel',  4),
  ('44444444-4444-4444-4444-444444444444', 'Priority Pass Select',       '1,300+ airport lounges worldwide',                                           0,     'annual',       'account_anniversary', NULL, 1, 30, 'travel',  5),
  ('44444444-4444-4444-4444-444444444444', 'Premier Collection Hotels',  '$100 experience credit + breakfast for 2 + room upgrade per stay',           100,   'annual',       'account_anniversary', NULL, 1, 14, 'hotel',   6),
  ('44444444-4444-4444-4444-444444444444', 'PRIOR Subscription',         'Complimentary PRIOR membership — curated trips & destination guides',        0,     'annual',       'account_anniversary', NULL, 1, 30, 'travel',  7);

-- ============================================================
-- 5. CITI STRATA PREMIER — $95/yr — 1 benefit
-- ============================================================
INSERT INTO benefits (card_id, title, description, value, frequency, reset_logic, reset_month, period_years, reminder_default_days, category, sort_order) VALUES
  ('55555555-5555-5555-5555-555555555555', 'Annual Hotel Credit',        '$100 off single hotel stay of $500+ via cititravel.com',                     100,   'annual',       'calendar_year',       1,    1, 14, 'hotel',   1);

-- ============================================================
-- 6. CHASE SAPPHIRE PREFERRED — $95/yr — 3 benefits
-- ============================================================
INSERT INTO benefits (card_id, title, description, value, frequency, reset_logic, reset_month, period_years, reminder_default_days, category, sort_order) VALUES
  ('66666666-6666-6666-6666-666666666666', 'Chase Travel Hotel Credit',  '$50 annual credit on hotel stays via Chase Travel',                          50,    'annual',       'account_anniversary', NULL, 1, 14, 'hotel',   1),
  ('66666666-6666-6666-6666-666666666666', 'DoorDash DashPass',          'Complimentary DashPass membership ($120 value) through 12/31/27',            120,   'annual',       'calendar_year',       1,    1, 14, 'dining',  2),
  ('66666666-6666-6666-6666-666666666666', 'DoorDash Monthly Promo',     '$10/mo DoorDash credit through 12/31/27 ($120/yr)',                          10,    'monthly',      'calendar_month',      NULL, 1, 3,  'dining',  3);

-- ============================================================
-- 7. CHASE SAPPHIRE RESERVE (Business) — $795/yr — 11 benefits
-- ============================================================
INSERT INTO benefits (card_id, title, description, value, frequency, reset_logic, reset_month, period_years, reminder_default_days, category, sort_order) VALUES
  ('77777777-7777-7777-7777-777777777777', 'Annual Travel Credit',       '$300 automatic statement credit for travel purchases',                       300,   'annual',       'account_anniversary', NULL, 1, 14, 'travel',        1),
  ('77777777-7777-7777-7777-777777777777', 'The Edit Hotel Credit',      'Up to $500/yr ($250/booking × 2) at The Edit hotels, 2-night min',           500,   'annual',       'account_anniversary', NULL, 1, 14, 'hotel',         2),
  ('77777777-7777-7777-7777-777777777777', 'Select Chase Travel Hotels', '$250 credit at select hotels, 2-night min, through 12/31/26',                250,   'annual',       'calendar_year',       1,    1, 14, 'hotel',         3),
  ('77777777-7777-7777-7777-777777777777', 'Google Workspace Credit',    '$200/yr statement credit on direct Google Workspace purchases',              200,   'annual',       'calendar_year',       1,    1, 14, 'shopping',      4),
  ('77777777-7777-7777-7777-777777777777', 'ZipRecruiter Credit',        '$400/yr ($200 Jan–Jun + $200 Jul–Dec) on ZipRecruiter',                      200,   'semi-annual',  'calendar_year',       1,    1, 7,  'shopping',      5),
  ('77777777-7777-7777-7777-777777777777', 'Curated Gift Card Credit',   '$100/yr ($50 Jan–Jun + $50 Jul–Dec) for curated gift cards',                 50,    'semi-annual',  'calendar_year',       1,    1, 7,  'shopping',      6),
  ('77777777-7777-7777-7777-777777777777', 'DoorDash DashPass + Credits','$420/yr: $120 DashPass + $300 monthly promos through 12/31/27',              35,    'monthly',      'calendar_month',      NULL, 1, 3,  'dining',        7),
  ('77777777-7777-7777-7777-777777777777', 'Lyft Credit',                '$10/mo Lyft credit through 9/30/27 ($120/yr)',                                10,    'monthly',      'calendar_month',      NULL, 1, 3,  'travel',        8),
  ('77777777-7777-7777-7777-777777777777', 'Global Entry/TSA/NEXUS',     '$120 Global Entry/TSA PreCheck/NEXUS fee credit every 4 years',               120,   'multi-year',   'account_anniversary', NULL, 4, 30, 'travel',        9),
  ('77777777-7777-7777-7777-777777777777', 'IHG Platinum Elite Status',  'Automatic IHG One Rewards Platinum Elite status through 12/31/27',           0,     'annual',       'calendar_year',       1,    1, 30, 'hotel',        10),
  ('77777777-7777-7777-7777-777777777777', 'Lounge Access',              'Sapphire + Priority Pass lounges, 2 complimentary guests',                   0,     'annual',       'account_anniversary', NULL, 1, 30, 'travel',       11);

-- ============================================================
-- 8. CAPITAL ONE VENTURE BUSINESS — $95/yr — 3 benefits
-- ============================================================
INSERT INTO benefits (card_id, title, description, value, frequency, reset_logic, reset_month, period_years, reminder_default_days, category, sort_order) VALUES
  ('88888888-8888-8888-8888-888888888888', 'Annual Travel Credit',       '$50/yr for bookings through Capital One Business Travel',                    50,    'annual',       'account_anniversary', NULL, 1, 14, 'travel',    1),
  ('88888888-8888-8888-8888-888888888888', 'Advertising/Software Credit','Up to $50/yr statement credit on qualifying ad/software purchases',          50,    'annual',       'calendar_year',       1,    1, 14, 'shopping',  2),
  ('88888888-8888-8888-8888-888888888888', 'Global Entry / TSA PreCheck','$120 Global Entry or TSA PreCheck fee credit every 4 years',                 120,   'multi-year',   'account_anniversary', NULL, 4, 30, 'travel',    3);

-- ============================================================
-- 9. CITI STRATA ELITE — $595/yr — 6 benefits
-- ============================================================
INSERT INTO benefits (card_id, title, description, value, frequency, reset_logic, reset_month, period_years, reminder_default_days, category, sort_order) VALUES
  ('99999999-9999-9999-9999-999999999999', 'Annual Hotel Benefit',       '$300 off hotel stay of 2+ nights via cititravel.com',                        300,   'annual',       'calendar_year',       1,    1, 14, 'hotel',         1),
  ('99999999-9999-9999-9999-999999999999', 'Blacklane Credit',           '$200/yr ($100 Jan–Jun + $100 Jul–Dec) premium chauffeur service',            100,   'semi-annual',  'calendar_year',       1,    1, 7,  'travel',        2),
  ('99999999-9999-9999-9999-999999999999', 'Annual Splurge Credit',      '$200/yr on up to 2 brands: 1stDibs, AA, Best Buy, Future, Live Nation',     200,   'annual',       'calendar_year',       1,    1, 14, 'shopping',      3),
  ('99999999-9999-9999-9999-999999999999', 'Admirals Club Passes',       '4 AA Admirals Club passes per calendar year ($300+ value)',                  0,     'annual',       'calendar_year',       1,    1, 30, 'travel',        4),
  ('99999999-9999-9999-9999-999999999999', 'Global Entry / TSA PreCheck','$120 Global Entry or TSA PreCheck fee credit every 4 years',                 120,   'multi-year',   'account_anniversary', NULL, 4, 30, 'travel',        5),
  ('99999999-9999-9999-9999-999999999999', 'Citigold Relationship Credit','$145 annual credit for qualifying Citigold banking clients',                145,   'annual',       'calendar_year',       1,    1, 14, 'shopping',      6);

-- ============================================================
-- 10. BANK OF AMERICA PREMIUM REWARDS ELITE — $550/yr — 4 benefits
-- ============================================================
INSERT INTO benefits (card_id, title, description, value, frequency, reset_logic, reset_month, period_years, reminder_default_days, category, sort_order) VALUES
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Airline Incidental Credit',  '$300/yr covers seat upgrades, baggage fees, in-flight, lounge fees',         300,   'annual',       'calendar_year',       1,    1, 14, 'travel',        1),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Lifestyle Credit',           '$150/yr for streaming, food delivery, fitness, rideshare',                   150,   'annual',       'calendar_year',       1,    1, 14, 'entertainment', 2),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Global Entry / TSA PreCheck','$120 Global Entry or TSA PreCheck fee credit every 4 years',                 120,   'multi-year',   'account_anniversary', NULL, 4, 30, 'travel',        3),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Priority Pass Select',       'Unlimited lounge access + up to 4 complimentary memberships',                0,     'annual',       'account_anniversary', NULL, 1, 30, 'travel',        4);

-- ============================================================
-- 11. AMEX BUSINESS PLATINUM — $895/yr — 11 benefits
-- ============================================================
INSERT INTO benefits (card_id, title, description, value, frequency, reset_logic, reset_month, period_years, reminder_default_days, category, sort_order) VALUES
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Airline Fee Credit',        '$200/yr on one selected airline for incidental fees',                        200,   'annual',       'calendar_year',       1,    1, 14, 'travel',        1),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'FHR / Hotel Collection',    '$600/yr (up to $300 × 2) prepaid Fine Hotels + Hotel Collection via Amex',   300,   'semi-annual',  'calendar_year',       1,    1, 7,  'hotel',         2),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'CLEAR+ Credit',             '$209/yr toward CLEAR+ membership',                                           209,   'annual',       'calendar_year',       1,    1, 30, 'travel',        3),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Dell Technologies Credit',  '$150/yr base credit on direct Dell purchases + $1k after $5k spend',        150,   'annual',       'calendar_year',       1,    1, 14, 'shopping',      4),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Adobe Credit',              '$250/yr after spending $600+ on Adobe in calendar year',                     250,   'annual',       'calendar_year',       1,    1, 14, 'shopping',      5),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Indeed Credit',             '$90/quarter ($360/yr) on direct Indeed purchases',                            90,    'quarterly',    'calendar_year',       1,    1, 7,  'shopping',      6),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Wireless Service Credit',   '$10/mo ($120/yr) on U.S. wireless provider purchases',                       10,    'monthly',      'calendar_month',      NULL, 1, 3,  'shopping',      7),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Global Entry / TSA PreCheck','$120 Global Entry or TSA PreCheck fee credit every 4 years',                120,   'multi-year',   'account_anniversary', NULL, 4, 30, 'travel',        8),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Centurion Lounge Access',   '1,550+ lounges: Centurion, Delta Sky Club, Priority Pass, Plaza Premium',   0,     'annual',       'account_anniversary', NULL, 1, 30, 'travel',        9),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Hilton Gold Status',        'Automatic Hilton Honors Gold Status enrollment',                             0,     'annual',       'account_anniversary', NULL, 1, 30, 'hotel',        10),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Marriott Gold Elite Status','Automatic Marriott Bonvoy Gold Elite Status enrollment',                     0,     'annual',       'account_anniversary', NULL, 1, 30, 'hotel',        11);

-- ============================================================
-- 12. AMEX BUSINESS GOLD — $375/yr — 3 benefits
-- ============================================================
INSERT INTO benefits (card_id, title, description, value, frequency, reset_logic, reset_month, period_years, reminder_default_days, category, sort_order) VALUES
  ('cccccccc-cccc-cccc-cccc-cccccccccccc', 'FedEx/Grubhub/Office Credit','$20/mo ($240/yr) at FedEx, Grubhub, or select office supply, enrollment req',20,   'monthly',      'calendar_month',      NULL, 1, 3,  'shopping',  1),
  ('cccccccc-cccc-cccc-cccc-cccccccccccc', 'Walmart+ Membership',        '$12.95/mo ($155.40/yr) Walmart+ membership credit',                          12.95, 'monthly',      'calendar_month',      NULL, 1, 3,  'shopping',  2),
  ('cccccccc-cccc-cccc-cccc-cccccccccccc', 'Squarespace Credit',         '$12.50/mo ($150/yr) Squarespace credit',                                     12.50, 'monthly',      'calendar_month',      NULL, 1, 3,  'shopping',  3);
