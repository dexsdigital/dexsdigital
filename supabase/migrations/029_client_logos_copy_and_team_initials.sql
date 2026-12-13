-- 029_client_logos_copy_and_team_initials.sql
-- 1. Update Home "commercial-paid" capability copy to clearly describe marketplace & e-commerce ads (Shopee Ads, Tokopedia Ads, TikTok Shop Ads).
-- 2. Update About "teamMembers" names to studio initials (Mr. AFK .. Mr. ABL) while preserving roles and portrait URLs.

UPDATE public.page_contents
SET
  data = jsonb_set(
    data,
    '{pillars}',
    COALESCE(
      (
        SELECT jsonb_agg(
          CASE
            WHEN (elem ->> 'id') = 'commercial-paid' THEN
              jsonb_set(
                elem,
                '{description}',
                '"Marketplace & e-commerce ad management across Shopee Ads, Tokopedia Ads, TikTok Shop Ads, and similar platforms to boost product traffic and online store sales"'::jsonb,
                true
              )
            ELSE elem
          END
        )
        FROM jsonb_array_elements(COALESCE(data -> 'pillars', '[]'::jsonb)) AS elem
      ),
      '[]'::jsonb
    ),
    true
  ),
  updated_at = NOW()
WHERE slug = 'home'
  AND jsonb_typeof(data -> 'pillars') = 'array';

UPDATE public.page_contents
SET
  data = jsonb_set(
    data,
    '{teamMembers}',
    COALESCE(
      (
        SELECT jsonb_agg(
          jsonb_set(
            elem,
            '{name}',
            to_jsonb(
              CASE upper(btrim(COALESCE(elem ->> 'name', '')))
                WHEN 'AFRIZAR KUMAR' THEN 'Mr. AFK'
                WHEN 'WAHYU HANDOKO' THEN 'Mr. WHO'
                WHEN 'MAHESA ALGHIFARI' THEN 'Mr. MHS'
                WHEN 'FALVA PUTRA' THEN 'Mr. FVH'
                WHEN 'FALVA FIDELLILAH' THEN 'Mr. FVH'
                WHEN 'ADITYA PUTRA' THEN 'Mr. MAM'
                WHEN 'ADITYA MAULANA' THEN 'Mr. MAM'
                WHEN 'ABDUL LATIEF' THEN 'Mr. ABL'
                ELSE COALESCE(elem ->> 'name', '')
              END
            ),
            true
          )
        )
        FROM jsonb_array_elements(COALESCE(data -> 'teamMembers', '[]'::jsonb)) AS elem
      ),
      '[]'::jsonb
    ),
    true
  ),
  updated_at = NOW()
WHERE slug = 'about'
  AND jsonb_typeof(data -> 'teamMembers') = 'array';
