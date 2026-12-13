-- DEXS Studio Website - Idempotent Seed Data
-- Run after 001_initial_schema.sql in Supabase SQL Editor.

-- 1. Site Settings (singleton id = 1)
INSERT INTO public.site_settings (
  id,
  site_name,
  tagline,
  contact_email,
  whatsapp_number,
  whatsapp_message,
  response_time_text,
  copyright_start_year,
  work_disclaimer,
  nav_links,
  footer_services,
  footer_company,
  social_links,
  legal_links,
  robots_index
)
VALUES (
  1,
  'DEXS DIGITAL',
  'A Digital Marketing, Web & Creative Agency helping brands scale high-quality leads, sales, and long-term brand growth through strategy, creative content, and data-driven advertising',
  'dexsinfo@dexsdigital.com',
  '6285117625851',
  'Hello Dexs Digital, I would like to discuss a project',
  'Within 1x24 hours',
  2025,
  'All work shown is fictional concept work created to demonstrate our approach',
  '[
    { "label": "Services", "to": "/services" },
    { "label": "Work", "to": "/work" },
    { "label": "About", "to": "/about" },
    { "label": "Insights", "to": "/insights" }
  ]'::jsonb,
  '[
    { "label": "Web Development", "to": "/services#web-development" },
    { "label": "Performance Marketing", "to": "/services#performance-marketing" },
    { "label": "All Services", "to": "/services" }
  ]'::jsonb,
  '[
    { "label": "Work", "to": "/work" },
    { "label": "About", "to": "/about" },
    { "label": "Insights", "to": "/insights" }
  ]'::jsonb,
  '[
    { "label": "Instagram", "href": "" },
    { "label": "Threads", "href": "" },
    { "label": "LinkedIn", "href": "" },
    { "label": "TikTok", "href": "" },
    { "label": "Facebook", "href": "" }
  ]'::jsonb,
  '[
    { "label": "Privacy Policy", "href": "/privacy-policy" },
    { "label": "Terms & Conditions", "href": "/terms" }
  ]'::jsonb,
  false
)
ON CONFLICT (id) DO NOTHING;

-- 2. Page Contents (6 slugs)
INSERT INTO public.page_contents (slug, data)
VALUES
(
  'home',
  '{
    "hero": {
      "code": "DEXS / 001",
      "tag": "DIGITAL GROWTH PARTNER",
      "titlePrefix": "We turn digital potential into",
      "titleEmphasis": "measurable growth",
      "description": "We build high-performing websites and strategic advertising experiences that help ambitious businesses grow",
      "primaryCta": { "label": "Start a Project", "to": "/contact" },
      "secondaryCta": { "label": "Explore Our Services", "to": "/services" },
      "visualIndex": "01",
      "captionLabel": "FORM / FUNCTION",
      "captionItems": ["Strategy", "Design", "Performance"],
      "footnoteLeft": "WEB DEVELOPMENT",
      "footnoteRight": "PERFORMANCE MARKETING",
      "scrollNote": "SCROLL TO EXPLORE ↓"
    },
    "intro": {
      "index": "01 / APPROACH",
      "title": "Great digital experiences start with the right strategy",
      "text": "We bring strategy, design, and performance together to create digital solutions that don''t just look good — they work"
    },
    "whatWeDo": {
      "eyebrow": "WHAT WE DO",
      "title": "Two capabilities, one growth objective",
      "panels": [
        {
          "number": "01",
          "eyebrow": "WEB DEVELOPMENT",
          "titleLines": ["Digital experiences", "that convert"],
          "description": "Purposeful websites built to communicate value and create meaningful customer experiences",
          "linkLabel": "Explore Web Development",
          "to": "/services#web-development",
          "variant": "blue"
        },
        {
          "number": "02",
          "eyebrow": "PERFORMANCE MARKETING",
          "titleLines": ["Advertising built", "around results"],
          "description": "Strategic paid media campaigns designed to reach the right audience and improve business performance",
          "linkLabel": "Explore Performance Marketing",
          "to": "/services#performance-marketing",
          "variant": "pale"
        }
      ]
    },
    "whyDexs": {
      "eyebrow": "WHY DEXS",
      "titleLines": ["More than execution", "A strategic approach to growth"],
      "principles": [
        { "number": "01", "title": "Strategy First", "description": "Every decision begins with the business objective and the audience" },
        { "number": "02", "title": "Design With Purpose", "description": "Clear, considered experiences that make value easier to understand" },
        { "number": "03", "title": "Performance Focused", "description": "Measured, tested, and continuously improved around meaningful outcomes" }
      ]
    },
    "processSteps": [
      { "number": "01", "title": "Discover", "description": "Understand the context and opportunity" },
      { "number": "02", "title": "Strategize", "description": "Define the right direction and plan" },
      { "number": "03", "title": "Execute", "description": "Bring the strategy to life with precision" },
      { "number": "04", "title": "Optimize", "description": "Learn from performance and improve" }
    ],
    "clientLogos": [
      { "id": "bahari-outbound", "name": "Bahari Outbound & Event", "logoUrl": "/media/clients/bahari-outbound.webp", "active": true },
      { "id": "estetikos", "name": "Estetikos", "logoUrl": "/media/clients/estetikos.webp", "active": true },
      { "id": "nsi", "name": "Nadira Sejahtera Indonesia (NSI)", "logoUrl": "/media/clients/nsi.webp", "active": true },
      { "id": "ar-rohmat", "name": "Masjid Ar-Rohmat Modernhill", "logoUrl": "/media/clients/ar-rohmat.webp", "active": true, "framed": true },
      { "id": "naratama", "name": "Naratama", "logoUrl": "/media/clients/naratama.webp", "active": true },
      { "id": "mastah-properti", "name": "Mastah Properti", "logoUrl": "/media/clients/mastah-properti.webp", "active": true },
      { "id": "dahlia-group", "name": "Dahlia Group", "logoUrl": "/media/clients/dahlia-group.webp", "active": true },
      { "id": "agp", "name": "PT Alexandra Garmindo Perkasa (AGP)", "logoUrl": "/media/clients/agp.webp", "active": true },
      { "id": "saudagar-properti", "name": "PT Saudagar Property Syariah", "logoUrl": "/media/clients/saudagar-properti.webp", "active": false },
      { "id": "muco", "name": "PT Maju Usaha Kolaborasi (muco)", "logoUrl": "/media/clients/muco.webp", "active": false },
      { "id": "baja-sumber-rezeki", "name": "PT Baja Sumber Rezeki", "logoUrl": "/media/clients/baja-sumber-rezeki.webp", "active": false },
      { "id": "tasnim-garden", "name": "Tasnim Garden", "logoUrl": "/media/clients/tasnim-garden.webp", "active": false },
      { "id": "tiga-cipta-estetika", "name": "PT Tiga Cipta Estetika", "logoUrl": "/media/clients/tiga-cipta-estetika.webp", "active": false },
      { "id": "cdi-facility", "name": "CDI Facility Services", "logoUrl": "/media/clients/cdi-facility.webp", "active": false },
      { "id": "organik-inti", "name": "PT Organik Inti Indonesia", "logoUrl": "/media/clients/organik-inti.webp", "active": false },
      { "id": "punakawan", "name": "Punakawan Build", "logoUrl": "/media/clients/punakawan.webp", "active": false },
      { "id": "dinar-multi-gemilang", "name": "PT Dinar Multi Gemilang", "logoUrl": "/media/clients/dinar-multi-gemilang.webp", "active": false },
      { "id": "berkah-amanah", "name": "CV Berkah Amanah", "logoUrl": "/media/clients/berkah-amanah.webp", "active": false },
      { "id": "pawon-arep", "name": "Pawon Arep", "logoUrl": "/media/clients/pawon-arep.webp", "active": false },
      { "id": "talaga-hijau", "name": "Talaga Hijau Cianjur", "logoUrl": "/media/clients/talaga-hijau.webp", "active": false },
      { "id": "enzo-room", "name": "Enzo Room", "logoUrl": "/media/clients/enzo-room.webp", "active": false },
      { "id": "azkail", "name": "Azkail", "logoUrl": "/media/clients/azkail.webp", "active": false },
      { "id": "zona-fried-chicken", "name": "Zona Fried Chicken", "logoUrl": "/media/clients/zona-fried-chicken.webp", "active": false },
      { "id": "sa-ta-ra", "name": "Sa Ta Ra", "logoUrl": "/media/clients/sa-ta-ra.webp", "active": false },
      { "id": "saudi-rental-mobil", "name": "SRM Saudi Rental Mobil", "logoUrl": "/media/clients/saudi-rental-mobil.webp", "active": false },
      { "id": "toko-jaya", "name": "Toko Jaya", "logoUrl": "/media/clients/toko-jaya.webp", "active": false },
      { "id": "tripitory", "name": "Tripitory", "logoUrl": "/media/clients/tripitory.webp", "active": false },
      { "id": "usman-properties", "name": "Usman Properties", "logoUrl": "/media/clients/usman-properties.webp", "active": false },
      { "id": "a-natural-brand", "name": "Organic Brand Partner", "logoUrl": "/media/clients/a-natural-brand.webp", "active": false },
      { "id": "babyboo", "name": "Babyboo", "logoUrl": "/media/clients/babyboo.webp", "active": false },
      { "id": "karya-verisa", "name": "CV Karya Verisa", "logoUrl": "/media/clients/karya-verisa.webp", "active": false },
      { "id": "facilitator-competent", "name": "Facilitator to Competent", "logoUrl": "/media/clients/facilitator-competent.webp", "active": false },
      { "id": "wisuda-id", "name": "Wisuda.id", "logoUrl": "/media/clients/wisuda-id.webp", "active": false },
      { "id": "kabisa", "name": "Kabisa+", "logoUrl": "/media/clients/kabisa.webp", "active": false },
      { "id": "kafidza-hijab", "name": "Kafidza Hijab", "logoUrl": "/media/clients/kafidza-hijab.webp", "active": false },
      { "id": "kangen-water", "name": "Kangen Water (Enagic)", "logoUrl": "/media/clients/kangen-water.webp", "active": false },
      { "id": "kavling-buah-tin", "name": "Kavling Buah Tin", "logoUrl": "/media/clients/kavling-buah-tin.webp", "active": false },
      { "id": "apotek-kawi-jaya", "name": "Apotek Kawi Jaya", "logoUrl": "/media/clients/apotek-kawi-jaya.webp", "active": false },
      { "id": "konsen", "name": "Konsen", "logoUrl": "/media/clients/konsen.webp", "active": false },
      { "id": "mata-pena-news", "name": "Mata Pena News", "logoUrl": "/media/clients/mata-pena-news.webp", "active": false },
      { "id": "mg-gold", "name": "MG", "logoUrl": "/media/clients/mg-gold.webp", "active": false },
      { "id": "momo-coffee", "name": "Momo Coffee", "logoUrl": "/media/clients/momo-coffee.webp", "active": false },
      { "id": "mahad-abu-bakar", "name": "Ma''had Abu Bakar Bogor", "logoUrl": "/media/clients/mahad-abu-bakar.webp", "active": false },
      { "id": "utsman-properti", "name": "Utsman Properti Indonesia", "logoUrl": "/media/clients/utsman-properti.webp", "active": false },
      { "id": "roti-datoek", "name": "Roti Datoek", "logoUrl": "/media/clients/roti-datoek.webp", "active": false },
      { "id": "al-muchtar-cimande", "name": "Yayasan Al-Muchtar Cimande", "logoUrl": "/media/clients/al-muchtar-cimande.webp", "active": false },
      { "id": "karamiharjo", "name": "Karamiharjo", "logoUrl": "/media/clients/karamiharjo.webp", "active": false },
      { "id": "be-lemonade", "name": "Be Lemonade", "logoUrl": "/media/clients/be-lemonade.webp", "active": false },
      { "id": "ernoth-screenprinting", "name": "Ernoth Screenprinting", "logoUrl": "/media/clients/ernoth-screenprinting.webp", "active": false },
      { "id": "kampoeng-salaf", "name": "Kampoeng Salaf", "logoUrl": "/media/clients/kampoeng-salaf.webp", "active": false },
      { "id": "nazhif", "name": "Nazhif", "logoUrl": "/media/clients/nazhif.webp", "active": false },
      { "id": "miniatur-madinah", "name": "Miniatur Madinah Al-Amien", "logoUrl": "/media/clients/miniatur-madinah.webp", "active": false },
      { "id": "oh-my-chicken", "name": "OMC! Oh My Chicken!", "logoUrl": "/media/clients/oh-my-chicken.webp", "active": false }
    ]
  }'::jsonb
),
(
  'services',
  '{
    "hero": {
      "eyebrow": "OUR SERVICES",
      "title": "Web Development & Performance Marketing",
      "text": "Two focused disciplines built to clarify your message, attract qualified demand, and drive measurable growth"
    },
    "offerings": [
      {
        "number": "01",
        "eyebrow": "WEB DEVELOPMENT",
        "title": "Build the digital foundation your business deserves",
        "description": "We plan, design, and develop websites that clarify your value, strengthen credibility, and move people toward action",
        "linkLabel": "Explore Web Development",
        "to": "/services#web-development",
        "features": [
          "Digital strategy & planning",
          "UX and UI design",
          "Responsive development",
          "Admin Dashboard Integration",
          "Hosting setup & production publish",
          "Ongoing optimization"
        ]
      },
      {
        "number": "02",
        "eyebrow": "PERFORMANCE MARKETING",
        "title": "Turn ad spend into qualified leads and sales",
        "description": "We manage data-driven paid advertising across Meta Ads, Google Ads, and TikTok Ads to increase sales, lower CPL, and grow brand reach",
        "linkLabel": "Explore Performance Marketing",
        "to": "/services#performance-marketing",
        "features": [
          "Meta Ads strategy",
          "Google Search campaigns",
          "Audience & keyword research",
          "Bid & placement split testing",
          "Landing page alignment",
          "Reporting & optimization"
        ]
      }
    ],
    "connectedGrowth": {
      "eyebrow": "PAID ACQUISITION SYSTEM",
      "title": "Targeting, ad setup, and optimization working together",
      "text": "Advertising reaches high-intent buyers. Clear offers turn attention into inquiries. Continuous bid optimization lowers cost per lead over time",
      "nodes": [
        { "title": "AUDIENCE & TRACKING", "subtitle": "Market research & pixel/GA4 setup" },
        { "title": "AD EXECUTION", "subtitle": "Structured Meta & Google campaigns" },
        { "title": "OPTIMIZATION", "subtitle": "Lower CPL & measurable leads" }
      ]
    },
    "planShowPriceByCategory": { "web": true, "marketing": true },
    "plansByCategory": {
      "web": [
        {
          "name": "STELLAR",
          "cadence": "3 PAGES",
          "summary": "Ideal for starter businesses",
          "price": "Rp 1.750.000",
          "techBadge": "Custom Coded",
          "featuresHeading": "INCLUDED",
          "features": [
            "3 Pages (Home, About, Contact)",
            "Professional & Responsive Design",
            "Domain .com / .id (1 Year)",
            "Hosting (1 Year)",
            "SSL Certificate (HTTPS)",
            "Basic SEO (On-Page)",
            "WhatsApp Integration",
            "Contact Form",
            "Google Analytics Setup",
            "Website Management User Manual",
            "30-Day Support Warranty"
          ],
          "to": "/contact?service=Web+Development"
        },
        {
          "name": "PLUS",
          "highlightBadge": "PAKET 3",
          "cadence": "5 PAGES",
          "summary": "Ideal for growing businesses",
          "price": "Rp 2.750.000",
          "techBadge": "Custom Coded",
          "featuresHeading": "INCLUDED",
          "features": [
            "5 Pages (Home, About, Service, Blog, Contact)",
            "Professional & Responsive Design",
            "Domain .com / .id (1 Year)",
            "Hosting (1 Year)",
            "SSL Certificate (HTTPS)",
            "Basic SEO (On-Page)",
            "WhatsApp Integration",
            "Contact Form",
            "Google Analytics Setup",
            "Website Management User Manual",
            "30-Day Support Warranty"
          ],
          "to": "/contact?service=Web+Development",
          "featured": true
        },
        {
          "name": "BISNIS",
          "cadence": "7 PAGES",
          "summary": "Ideal for professional businesses",
          "price": "Rp 3.750.000",
          "techBadge": "Custom Coded",
          "featuresHeading": "INCLUDED",
          "features": [
            "7 Pages (Home, About, Service, Portfolio, Blog, Testimonials, Contact)",
            "Professional & Responsive Design",
            "Domain .com / .id (1 Year)",
            "Hosting (1 Year)",
            "SSL Certificate (HTTPS)",
            "Basic SEO (On-Page)",
            "WhatsApp Integration",
            "Contact Form",
            "Google Analytics Setup",
            "Website Management User Manual",
            "30-Day Support Warranty"
          ],
          "to": "/contact?service=Web+Development"
        }
      ],
      "marketing": [
        {
          "name": "Starter",
          "cadence": "For Growing Brands · Customizable",
          "summary": "Built for businesses starting paid ads with verified tracking, structured audience targeting, and controlled initial ad spend",
          "features": [
            "Market, competitor & tracking audit (Meta Pixel/GA4)",
            "Structured Meta Ads or Google Search setup",
            "Audience targeting & campaign structure setup",
            "Clear monthly Leads, CPL & CTR report"
          ],
          "to": "/contact?service=Performance+Marketing"
        },
        {
          "name": "Growth",
          "cadence": "Most Popular · Scale Leads & Sales",
          "summary": "Designed to scale high-quality leads and sales while cutting wasted ad spend through continuous bid and targeting optimization",
          "features": [
            "Ad funnel & retargeting optimization",
            "Split testing across audiences & ad placements",
            "Campaign alignment with landing offer goals",
            "30–180 day KPI tracking & CPL reduction"
          ],
          "to": "/contact?service=Performance+Marketing",
          "featured": true
        },
        {
          "name": "Scale",
          "cadence": "Multi-Channel Paid Growth",
          "summary": "Full paid media management uniting Meta Ads, Google Ads, TikTok Ads, and continuous bid optimization—customizable to budget",
          "features": [
            "Multi-channel paid ads management & optimization",
            "Dedicated Paid Ads Strategist & Performance Analyst",
            "Server-side tracking & real-time analytics monitoring",
            "Executive growth reviews & budget scaling"
          ],
          "to": "/contact?service=Performance+Marketing"
        }
      ]
    },
    "planHighlightsByCategory": {
      "web": [
        { "title": "Modern Design", "subtitle": "Professional & responsive layout", "icon": "design" },
        { "title": "Custom Coded", "subtitle": "Clean, scalable code from LP to ERP", "icon": "shield" },
        { "title": "Optimal Performance", "subtitle": "Fast loading & SEO friendly", "icon": "speed" },
        { "title": "Support", "subtitle": "Ongoing technical support", "icon": "support" }
      ],
      "marketing": []
    },
    "planDisclaimerByCategory": {
      "web": "",
      "marketing": ""
    },
    "ctaTitle": "Let''s design a smarter path to growth"
  }'::jsonb
),
(
  'web-development',
  '{
    "hero": {
      "eyebrow": "WEB DEVELOPMENT",
      "title": "Websites that make your business stand out",
      "text": "We design and develop strategic digital experiences that strengthen your brand, communicate your value, and support business growth"
    },
    "categories": [
      { "title": "Corporate Websites", "description": "Clarity and credibility for complex organizations" },
      { "title": "Business Websites", "description": "Focused platforms built to support growth" },
      { "title": "Landing Pages", "description": "High-intent experiences designed for action" },
      { "title": "E-commerce Websites", "description": "Refined shopping experiences that reduce friction" }
    ],
    "capabilities": [
      "UX Research & Planning",
      "UI Design",
      "Website Development",
      "Responsive Design",
      "Admin Dashboard Integration",
      "SEO Foundation",
      "Analytics Integration",
      "Website Optimization"
    ],
    "processSteps": [
      { "number": "01", "title": "Discover", "description": "Understand the business and audience" },
      { "number": "02", "title": "Plan", "description": "Define scope, structure, and priorities" },
      { "number": "03", "title": "Design", "description": "Create the visual and interaction system" },
      { "number": "04", "title": "Develop", "description": "Build a fast, responsive experience" },
      { "number": "05", "title": "Launch", "description": "Validate, release, and improve" }
    ],
    "faqs": [
      {
        "question": "How long does a website project take?",
        "answer": "Most projects take 8–16 weeks, depending on scope, content readiness, and technical complexity"
      },
      {
        "question": "Can you work with our existing brand?",
        "answer": "Yes. We can extend a mature identity into digital or identify focused improvements where needed"
      },
      {
        "question": "Do you provide content and SEO support?",
        "answer": "We build the strategic structure and SEO foundation, and can support content planning and production"
      },
      {
        "question": "What happens after launch?",
        "answer": "We offer ongoing optimization and support based on your team, platform, and growth goals"
      }
    ]
  }'::jsonb
),
(
  'performance-marketing',
  '{
    "hero": {
      "eyebrow": "PERFORMANCE MARKETING",
      "title": "Turn advertising investment into measurable opportunities",
      "text": "We develop and optimize paid media strategies that connect your business with the right audience and support sustainable growth"
    },
    "channels": [
      {
        "mark": "M",
        "eyebrow": "META ADS",
        "title": "Build demand through relevance and creative learning",
        "features": ["Campaign Strategy", "Audience Targeting", "Creative Testing", "Campaign Optimization"]
      },
      {
        "mark": "G",
        "eyebrow": "GOOGLE ADS",
        "title": "Capture intent at the moment it matters",
        "dark": true,
        "features": ["Search Campaigns", "Keyword Strategy", "Campaign Structure", "Conversion Optimization"]
      }
    ],
    "measurement": {
      "eyebrow": "MEASUREMENT",
      "title": "The signals behind better decisions",
      "sampleLabel": "ILLUSTRATIVE DASHBOARD — SAMPLE DATA ONLY",
      "chartLabel": "Campaign performance trend",
      "bars": [44, 62, 53, 78, 71, 92, 84],
      "metrics": [
        { "label": "ROAS", "value": "4.2x" },
        { "label": "CPA", "value": "$48" },
        { "label": "CTR", "value": "3.8%" },
        { "label": "CPC", "value": "$2.14" },
        { "label": "CONV. RATE", "value": "6.4%" },
        { "label": "LEAD VOLUME", "value": "284" }
      ]
    },
    "integration": {
      "eyebrow": "FROM CLICK TO CONVERSION",
      "title": "Advertising and landing pages should work as one experience",
      "text": "Strong campaigns do not end at the click. We align audience intent, ad messaging, landing page structure, and measurement to create a more coherent path to action"
    },
    "faqs": [
      {
        "question": "Which advertising platforms do you manage?",
        "answer": "Our core focus is Meta Ads and Google Ads, selected and structured around your audience and objective"
      },
      {
        "question": "What budget do we need to begin?",
        "answer": "The right level depends on market, goals, and existing demand. We recommend a level that can generate useful learning"
      },
      {
        "question": "How do you report performance?",
        "answer": "We report clearly against agreed business and campaign metrics, with context and recommended actions"
      },
      {
        "question": "Are the dashboard numbers shown real results?",
        "answer": "No. All metrics displayed on this prototype are clearly labeled sample data and do not represent client performance"
      }
    ],
    "ctaTitle": "Make every click work harder"
  }'::jsonb
),
(
  'about',
  '{
    "hero": {
      "eyebrow": "ABOUT DEXS",
      "title": "Built on strategy\nDriven by measurable growth",
      "text": "Dexs Digital brings together digital strategy, creative thinking, and performance-focused execution to help businesses move forward"
    },
    "whoWeAre": {
      "eyebrow": "WHO WE ARE",
      "title": "A focused digital partner for businesses with ambition",
      "text": "We work at the intersection of website development and performance marketing—two disciplines that are more powerful when considered together"
    },
    "mission": {
      "eyebrow": "OUR MISSION",
      "title": "Make digital growth more intentional",
      "text": "Our mission is to help businesses replace fragmented activity with clear thinking, purposeful experiences, and measurable progress"
    },
    "philosophy": {
      "eyebrow": "OUR PHILOSOPHY",
      "title": "Professional, High Integrity, and Best-in-Class Service",
      "items": [
        {
          "number": "01",
          "title": "Professional Execution",
          "description": "Specialist teams executing strategy, web engineering, creative content, and performance ads to rigorous studio standards"
        },
        {
          "number": "02",
          "title": "Integrity & Transparency",
          "description": "Honest metrics, open real-time reporting, and disciplined budget accountability built on mutual trust"
        },
        {
          "number": "03",
          "title": "Best-in-Class Service",
          "description": "Responsive communication, tailored digital solutions, and dedicated long-term partner support"
        }
      ]
    },
    "capabilities": [
      "Meta Ads",
      "Google Ads",
      "Commercial Paid",
      "Web Development",
      "SEO/GEO",
      "Ads Creative"
    ],
    "teamMembers": [
      { "name": "Mr. AFK", "role": "Founder & CEO Dexs Digital", "imageUrl": "/media/team/afrizar-kumar.webp?v=2" },
      { "name": "Mr. WHO", "role": "Chief Finance Officer Dexs", "imageUrl": "/media/team/wahyu-handoko.webp?v=2" },
      { "name": "Mr. MHS", "role": "Web Developer & Designer", "imageUrl": "/media/team/mahesa-alghifari.webp?v=2" },
      { "name": "Mr. FVH", "role": "Digital Marketing Strategist", "imageUrl": "/media/team/falva-fidellilah.webp?v=2" },
      { "name": "Mr. MAM", "role": "Content Writer", "imageUrl": "/media/team/aditya-maulana.webp?v=2" },
      { "name": "Mr. ABL", "role": "Customer Service", "imageUrl": "/media/team/abdul-latief.webp?v=2" }
    ]
  }'::jsonb
),
(
  'contact',
  '{
    "hero": {
      "eyebrow": "CONTACT",
      "title": "Let''s talk about what''s next",
      "text": "Tell us about your business, your goals, and the challenges you''re looking to solve"
    },
    "side": {
      "heading": "Start a conversation",
      "description": "Share a little context and we’ll respond with relevant next steps",
      "inquiriesLabel": "GENERAL INQUIRIES",
      "email": "dexsinfo@dexsdigital.com",
      "responseLabel": "RESPONSE TIME",
      "responseTime": "Within 1x24 hours"
    },
    "serviceOptions": ["Web Development", "Performance Marketing"],
    "budgetRanges": ["$10k–$25k", "$25k–$50k", "$50k+", "Not sure yet"]
  }'::jsonb
)
ON CONFLICT (slug) DO NOTHING;

-- 3. Projects (1 flagship Web Development build + 2 specialist concept rows)
INSERT INTO public.projects (
  slug,
  name,
  scope_label,
  overview_title,
  overview_image_url,
  client_name,
  industry,
  category,
  services,
  timeline,
  overview,
  tone,
  mockup_style,
  cover_image_url,
  live_url,
  repo_url,
  stack_keys,
  gallery_images,
  metrics,
  is_fictional,
  is_featured_home,
  status,
  sort_order
)
VALUES
  (
    'dexs-digital-platform',
    'Dexs Digital Platform',
    'Agency Platform & Workspace',
    'Engineering a high-converting agency platform backed by a structured Supabase workspace',
    '/work/dexs-digital/cover-overview.webp',
    'Dexs Digital (Internal Product)',
    'Digital Growth Agency',
    'Web Development',
    'Web Architecture, UI/UX System, Content Workspace, Technical SEO',
    'Built In-House · Production Launch',
    'We designed and engineered Dexs Digital’s own flagship platform from the ground up—combining modular conversion sections, an interactive project delivery showcase, a Self-Serve Publishing Workspace with client-side WebP optimization, and subpath-safe deployment',
    'visual-blue',
    'slate-macbook',
    '/work/dexs-digital/cover-overview.webp',
    'https://mahesaalghifari.github.io/dexsdigital/',
    'https://github.com/MahesaAlghifari/dexsdigital',
    '["react", "typescript", "tailwindcss", "vite", "supabase", "postgresql", "git"]'::jsonb,
    '[]'::jsonb,
    '[
      {"label": "Self-Serve Control", "value": "100% Editable", "detail": "Live editing across Pages, Portfolio Case Studies, Insights, Services, and Site Settings via Supabase Auth + RLS"},
      {"label": "Asset Optimization", "value": "< 70 KB WebP", "detail": "Client-side cropping and compressed WebP portfolio screens alongside 1200x630 Open Graph previews"},
      {"label": "Subpath Delivery", "value": "Dual-Base Build", "detail": "Single Vite TypeScript codebase supporting root custom domains and /dexsdigital/ preview paths seamlessly"}
    ]'::jsonb,
    false,
    true,
    'published',
    1
  ),
  (
    'karyaflow-workspace',
    'KaryaFlow Workspace',
    'Full-Stack Web App',
    'Built so teams and clients collaborate without scattered spreadsheets',
    NULL,
    'KaryaFlow Software (Concept)',
    'B2B SaaS',
    'Web Development',
    'Full-Stack Web App, Design System, Database Architecture',
    '8 Weeks · Concept Showcase',
    'KaryaFlow replaces fragmented files spread across chats and emails so teams track project progress, approvals, and billing in one clear workspace',
    'visual-blue',
    'none',
    NULL,
    NULL,
    NULL,
    '["react", "typescript", "tailwindcss", "vite", "supabase", "postgresql"]'::jsonb,
    '[]'::jsonb,
    '[
      {"label": "Client onboarding time", "value": "3x Faster", "detail": "Guided workspace creation to live client board"},
      {"label": "Mobile speed score target", "value": "99/100", "detail": "Fast loading experience across phones and laptops"},
      {"label": "Content updates by internal team", "value": "100% Self-Serve", "detail": "Manage pages and deliverables without coding"}
    ]'::jsonb,
    true,
    true,
    'published',
    2
  ),
  (
    'aurelia-botanicals-scale',
    'Aurelia Botanicals',
    'Paid Ads & Funnel',
    'Aligning paid social creative directly with pages designed to convert',
    NULL,
    'Aurelia Botanicals (Concept)',
    'D2C Skincare & Beauty',
    'Performance Marketing',
    'Meta Ads, TikTok Ads, Funnel CRO, Server-Side Tracking',
    '12 Weeks · Concept Showcase',
    'Matching each Meta and TikTok ad angle to a dedicated product landing page helps skincare buyers move naturally from discovery to checkout',
    'visual-navy',
    'none',
    NULL,
    NULL,
    NULL,
    '["meta-ads", "tiktok-ads", "ga4", "gtm", "looker-studio", "hotjar"]'::jsonb,
    '[]'::jsonb,
    '[
      {"label": "Blended campaign return target", "value": "4.1x ROAS", "detail": "Consistent return across cold and retargeting ads"},
      {"label": "Cost per purchase improvement", "value": "-32% CPA", "detail": "Lower acquisition costs via faster offer pages"},
      {"label": "Creative & landing page alignment", "value": "2.4x CTR", "detail": "Consistent messaging from social ad to checkout"}
    ]'::jsonb,
    true,
    true,
    'published',
    3
  )
ON CONFLICT (slug) DO NOTHING;

-- 4. Case Study Process Stages (3 projects * 4 stages = 12 rows)
WITH stage_seed(slug, section_key, section_label, heading, short_summary, text, deliverables, images, is_notice, sort_order) AS (
  VALUES
    ('dexs-digital-platform', 'design', '03 / DESIGN', 'UI & UX Design', 'Conversion hierarchy, offering UX & editorial clarity', 'Designed a disciplined Cerulean-Sky and Porcelain Ice visual system anchored by Manrope & Inter typography, clear scannability on dense capability sections, and consistent SubpageHero framing across all public and legal routes', '["Design Tokens & CSS Layers", "Interactive Services UX", "Editorial Case Study Layout", "Responsive Grid System"]'::jsonb, '[{"url": "/work/dexs-digital/design-1-home.webp", "caption": "Home What We Do dual-card architecture separating Web Development and Performance Marketing tracks"}, {"url": "/work/dexs-digital/design-2-services.webp", "caption": "Services Offering tab switcher pairing structured deliverables with connected growth context"}, {"url": "/work/dexs-digital/design-3-work.webp", "caption": "Portfolio Work index featuring category filters and Auto-Mockup framed case study cards"}, {"url": "/work/dexs-digital/design-4-insights.webp", "caption": "Editorial Insights article layout with reading progress indicator, author metadata, and direct share actions"}]'::jsonb, false, 1),
    ('dexs-digital-platform', 'development', '04 / DEVELOPMENT', 'Development', 'React 19 interactive modules, Self-Serve Workspace & subpath routing', 'Built with React 19, TypeScript 5.7, Tailwind CSS v4, and Supabase Postgres with Row Level Security. Custom BASE_URL-aware media resolvers, interactive process wheels, and a Structured Content Workspace eliminate developer bottlenecks for daily updates', '["Interactive 4-Step Wheel", "Supabase Auth & RLS Workspace", "WebP Media Optimizer", "Subpath-Safe Asset Resolver"]'::jsonb, '[{"url": "/work/dexs-digital/dev-1-interactive-deliver.webp", "caption": "Interactive 4-step Delivery Process wheel synced dynamically to live Web Development case study visuals"}, {"url": "/work/dexs-digital/dev-2-admin-gateway.webp", "caption": "Supabase Auth studio gateway protected by admin_users row-level authorization and strict noindex headers"}, {"url": "/work/dexs-digital/dev-3-responsive-system.webp", "caption": "Mobile-first 390px layout validation across Home Hero and Services Delivery controls with zero horizontal overflow"}]'::jsonb, false, 2),
    ('dexs-digital-platform', 'testing-deploy', '05 / LAUNCH', 'Testing & Deploy', 'Lead routing QA, Open Graph & dual-environment deployment', 'Verified end-to-end form validation, WhatsApp direct deep-linking, 1200x630 Open Graph metadata, environment-gated search indexing controls, and zero-error TypeScript checks ahead of GitHub Pages preview launch', '["WhatsApp & Email Lead Routing", "1200x630 OG & Twitter Cards", "VITE_ALLOW_INDEXING Gate", "GitHub Pages Subpath Deploy"]'::jsonb, '[{"url": "/work/dexs-digital/launch-1-contact-seo.webp", "caption": "Conversion-ready Contact Hub combining instant WhatsApp/Email actions with validated Supabase lead intake"}]'::jsonb, false, 3),
    ('dexs-digital-platform', 'documentation', '06 / HANDOVER', 'Documentation & User Manual', 'Self-Serve Publishing handbook & go-live checklist', 'Prepared structured documentation covering visual Page Content editors, Auto-Mockup frame selection, safe WebP media replacements, and the single-variable indexing switch (VITE_ALLOW_INDEXING) for effortless domain go-live', '["Publishing Handbook", "Media Library Playbook", "Go-Live Indexing Switch"]'::jsonb, '[]'::jsonb, false, 4),

    ('karyaflow-workspace', 'design', '03 / DESIGN', 'UI & UX Design', 'Clean user flows & visual screens', 'Designing a clean, modern layout so visitors immediately understand your offer and feel confident reaching out on any device', '["Wireframes", "Visual System", "Mobile Preview"]'::jsonb, '[]'::jsonb, false, 1),
    ('karyaflow-workspace', 'development', '04 / DEVELOPMENT', 'Development', 'Fast build & easy admin updates', 'Turning approved designs into a fast, responsive website that is easy for your team to update anytime without touching code', '["Responsive Build", "Admin Dashboard", "Speed Optimization"]'::jsonb, '[]'::jsonb, false, 2),
    ('karyaflow-workspace', 'testing-deploy', '05 / LAUNCH', 'Testing & Deploy', 'Cross-device QA & public launch', 'Checking every button, form, and mobile view thoroughly before launching your site live to the public with active HTTPS security', '["Cross-Device QA", "Domain & SSL", "Live Launch"]'::jsonb, '[]'::jsonb, false, 3),
    ('karyaflow-workspace', 'documentation', '06 / HANDOVER', 'Documentation & User Manual', 'Visual handbook for your team', 'Every project concludes with clear documentation and a visual User Manual so your team can publish content and manage updates independently', '["Project Docs", "Visual User Manual", "Team Handover"]'::jsonb, '[]'::jsonb, false, 4),

    ('aurelia-botanicals-scale', 'research-strategy', '03 / STRATEGY', 'Research & Funnel Strategy', 'Audience map & buyer journey', 'Mapping your ideal skincare buyers, core product hooks, and the clearest path from first ad click to completed order', '["Buyer Mapping", "Funnel Architecture", "Conversion Tracking"]'::jsonb, '[]'::jsonb, false, 1),
    ('aurelia-botanicals-scale', 'creatives-landing', '04 / PRODUCTION', 'Ad Creatives & Landing Pages', 'Matched visuals & offer pages', 'Producing aligned Meta and TikTok ad visuals paired with dedicated offer pages so prospects see one consistent promise', '["Video & Static Ads", "Offer Landing Page", "Mobile Checkout"]'::jsonb, '[]'::jsonb, false, 2),
    ('aurelia-botanicals-scale', 'launch-optimization', '05 / OPTIMIZATION', 'Campaign Launch & Optimization', 'Live testing & budget protection', 'Launching tracked campaigns and rotating creative angles routinely so ad spend concentrates on the best-performing combinations', '["Routine Pacing", "Audience Testing", "Budget Protection"]'::jsonb, '[]'::jsonb, false, 3),
    ('aurelia-botanicals-scale', 'reports-playbook', '06 / REPORTING', 'Monthly Reports & Playbook', 'Clear reporting & next-step plan', 'You receive easy-to-read visual performance reports—never confusing spreadsheets—alongside an actionable playbook for next month', '["Visual Report", "Clear Insights", "Next-Month Playbook"]'::jsonb, '[]'::jsonb, false, 4)
)
INSERT INTO public.case_study_sections (
  project_id,
  section_key,
  section_label,
  heading,
  short_summary,
  text,
  deliverables,
  images,
  is_notice,
  sort_order
)
SELECT
  p.id,
  s.section_key,
  s.section_label,
  s.heading,
  s.short_summary,
  s.text,
  s.deliverables,
  s.images,
  s.is_notice,
  s.sort_order
FROM stage_seed s
JOIN public.projects p ON p.slug = s.slug
ON CONFLICT (project_id, section_key) DO NOTHING;

-- 5. Insights (5 articles with body_blocks + seo_config)
INSERT INTO public.insights (
  slug,
  category,
  published_date,
  title,
  excerpt,
  cover_image_url,
  author_name,
  author_role,
  read_time,
  body_blocks,
  seo_config,
  status,
  sort_order
)
VALUES
  (
    'website-beyond-brochure',
    'Digital Strategy',
    '06 May 2025',
    'Why Your Website Is More Than Just a Digital Brochure',
    'The strategic role your website plays across trust, demand, and long-term business growth',
    NULL,
    'Mahesa Pratama',
    'Web Engineering Lead',
    '5 min read',
    '[
      {
        "id": "lead",
        "type": "lead",
        "text": "A business website is not a static piece of communication. It is where positioning becomes tangible, where trust is evaluated, and where interest becomes action."
      },
      { "id": "h-role", "type": "heading", "level": 2, "text": "Start with the role, not the pages." },
      {
        "id": "p-role",
        "type": "paragraph",
        "text": "Before discussing layouts or technology, define what the website must do for the business and its audience. That objective should shape every later decision—from information architecture to measurement."
      },
      { "id": "h-clarity", "type": "heading", "level": 2, "text": "Clarity is a performance advantage." },
      {
        "id": "p-clarity",
        "type": "paragraph",
        "text": "People should quickly understand what you offer, why it matters, and what to do next. Strong design does not add complexity; it creates order and makes important decisions easier."
      },
      {
        "id": "q-intent",
        "type": "quote",
        "text": "“A high-performing digital experience aligns business intent with audience need.”"
      },
      { "id": "h-evidence", "type": "heading", "level": 2, "text": "Connect experience to evidence." },
      {
        "id": "p-evidence",
        "type": "paragraph",
        "text": "Analytics, user behavior, campaign context, and commercial data should inform ongoing improvements. Launch is not the end of the work. It is the beginning of better information."
      }
    ]'::jsonb,
    '{
      "focusKeyword": "business website",
      "relatedKeywords": ["digital experience", "website conversion"],
      "seoTitle": "Why Your Business Website Drives Long-Term Growth",
      "metaDescription": "Discover why a strategic business website is more than a digital brochure and how clarity, UX, and analytics turn visitors into qualified client leads.",
      "coverImageAlt": "Ilustrasi strategi website bisnis modern Dexs Digital untuk membangun kepercayaan klien",
      "robots": "index, follow",
      "schemaType": "Article+FAQ",
      "faqItems": [
        {
          "question": "Why is a business website more than just a digital brochure?",
          "answer": "A well-built business website actively builds credibility, explains your offer clearly, captures leads, and connects visitor analytics directly to sales growth."
        },
        {
          "question": "When should a company redesign or upgrade its website?",
          "answer": "When traffic grows from ads or search but visitors rarely inquire, or when your current site fails to communicate your positioning clearly on mobile."
        }
      ]
    }'::jsonb,
    'published',
    1
  ),
  (
    'landing-pages-convert',
    'Conversion Optimization',
    '22 April 2025',
    'What Makes a Landing Page Convert?',
    'A practical look at message clarity, hierarchy, relevance, and momentum',
    NULL,
    'Raka Wijaya',
    'UX & Conversion Strategist',
    '4 min read',
    '[
      {
        "id": "lead",
        "type": "lead",
        "text": "A business website is not a static piece of communication. It is where positioning becomes tangible, where trust is evaluated, and where interest becomes action."
      },
      { "id": "h-role", "type": "heading", "level": 2, "text": "Start with the role, not the pages." },
      {
        "id": "p-role",
        "type": "paragraph",
        "text": "Before discussing layouts or technology, define what the website must do for the business and its audience. That objective should shape every later decision—from information architecture to measurement."
      },
      { "id": "h-clarity", "type": "heading", "level": 2, "text": "Clarity is a performance advantage." },
      {
        "id": "p-clarity",
        "type": "paragraph",
        "text": "People should quickly understand what you offer, why it matters, and what to do next. Strong design does not add complexity; it creates order and makes important decisions easier."
      },
      {
        "id": "q-intent",
        "type": "quote",
        "text": "“A high-performing digital experience aligns business intent with audience need.”"
      },
      { "id": "h-evidence", "type": "heading", "level": 2, "text": "Connect experience to evidence." },
      {
        "id": "p-evidence",
        "type": "paragraph",
        "text": "Analytics, user behavior, campaign context, and commercial data should inform ongoing improvements. Launch is not the end of the work. It is the beginning of better information."
      }
    ]'::jsonb,
    '{
      "focusKeyword": "landing page",
      "relatedKeywords": ["conversion optimization", "message clarity"],
      "seoTitle": "What Makes a High-Converting Landing Page? | Dexs",
      "metaDescription": "Learn what makes a landing page convert effectively through strong message hierarchy, fast mobile loading, social proof, and frictionless inquiry CTAs.",
      "coverImageAlt": "Desain struktur landing page dengan konversi tinggi untuk kampanye digital",
      "robots": "index, follow",
      "schemaType": "Article"
    }'::jsonb,
    'published',
    2
  ),
  (
    'paid-advertising-metrics',
    'Performance Marketing',
    '09 April 2025',
    'Understanding the Metrics Behind Paid Advertising',
    'How to connect campaign metrics to commercial outcomes that matter',
    NULL,
    'Nadia Kusuma',
    'Performance Marketing Lead',
    '6 min read',
    '[
      {
        "id": "lead",
        "type": "lead",
        "text": "A business website is not a static piece of communication. It is where positioning becomes tangible, where trust is evaluated, and where interest becomes action."
      },
      { "id": "h-role", "type": "heading", "level": 2, "text": "Start with the role, not the pages." },
      {
        "id": "p-role",
        "type": "paragraph",
        "text": "Before discussing layouts or technology, define what the website must do for the business and its audience. That objective should shape every later decision—from information architecture to measurement."
      },
      { "id": "h-clarity", "type": "heading", "level": 2, "text": "Clarity is a performance advantage." },
      {
        "id": "p-clarity",
        "type": "paragraph",
        "text": "People should quickly understand what you offer, why it matters, and what to do next. Strong design does not add complexity; it creates order and makes important decisions easier."
      },
      {
        "id": "q-intent",
        "type": "quote",
        "text": "“A high-performing digital experience aligns business intent with audience need.”"
      },
      { "id": "h-evidence", "type": "heading", "level": 2, "text": "Connect experience to evidence." },
      {
        "id": "p-evidence",
        "type": "paragraph",
        "text": "Analytics, user behavior, campaign context, and commercial data should inform ongoing improvements. Launch is not the end of the work. It is the beginning of better information."
      }
    ]'::jsonb,
    '{
      "focusKeyword": "paid advertising",
      "relatedKeywords": ["campaign metrics", "ROAS", "cost per lead"],
      "seoTitle": "Paid Advertising Metrics That Drive Real Business ROI",
      "metaDescription": "Understand the paid advertising metrics that actually matter beyond clicks, from cost per qualified lead to ROAS and landing page conversion alignment.",
      "coverImageAlt": "Grafik evaluasi performa iklan berbayar Meta Ads dan Google Ads",
      "robots": "index, follow",
      "schemaType": "Article"
    }'::jsonb,
    'published',
    3
  ),
  (
    'design-and-performance',
    'Website & UX',
    '27 March 2025',
    'Why Design and Performance Should Work Together',
    'Beautiful interfaces are only valuable when they make decisions easier',
    NULL,
    'Mahesa Pratama',
    'Web Engineering Lead',
    '5 min read',
    '[
      {
        "id": "lead",
        "type": "lead",
        "text": "A business website is not a static piece of communication. It is where positioning becomes tangible, where trust is evaluated, and where interest becomes action."
      },
      { "id": "h-role", "type": "heading", "level": 2, "text": "Start with the role, not the pages." },
      {
        "id": "p-role",
        "type": "paragraph",
        "text": "Before discussing layouts or technology, define what the website must do for the business and its audience. That objective should shape every later decision—from information architecture to measurement."
      },
      { "id": "h-clarity", "type": "heading", "level": 2, "text": "Clarity is a performance advantage." },
      {
        "id": "p-clarity",
        "type": "paragraph",
        "text": "People should quickly understand what you offer, why it matters, and what to do next. Strong design does not add complexity; it creates order and makes important decisions easier."
      },
      {
        "id": "q-intent",
        "type": "quote",
        "text": "“A high-performing digital experience aligns business intent with audience need.”"
      },
      { "id": "h-evidence", "type": "heading", "level": 2, "text": "Connect experience to evidence." },
      {
        "id": "p-evidence",
        "type": "paragraph",
        "text": "Analytics, user behavior, campaign context, and commercial data should inform ongoing improvements. Launch is not the end of the work. It is the beginning of better information."
      }
    ]'::jsonb,
    '{
      "focusKeyword": "design and performance",
      "relatedKeywords": ["UX clarity", "website speed"],
      "seoTitle": "Why Web Design and Performance Must Work Together",
      "metaDescription": "See how combining crisp visual hierarchy with fast technical performance removes buyer friction and elevates brand trust across desktop and mobile devices.",
      "coverImageAlt": "Kolaborasi desain UI/UX bersih dan kecepatan performa website",
      "robots": "index, follow",
      "schemaType": "Article"
    }'::jsonb,
    'published',
    4
  ),
  (
    'website-growth-mistakes',
    'Business & Technology',
    '12 March 2025',
    'Common Website Mistakes That Affect Business Growth',
    'Five avoidable issues that weaken digital credibility and conversion',
    NULL,
    'Dexs Editorial Team',
    'Digital Growth Studio',
    '4 min read',
    '[
      {
        "id": "lead",
        "type": "lead",
        "text": "A business website is not a static piece of communication. It is where positioning becomes tangible, where trust is evaluated, and where interest becomes action."
      },
      { "id": "h-role", "type": "heading", "level": 2, "text": "Start with the role, not the pages." },
      {
        "id": "p-role",
        "type": "paragraph",
        "text": "Before discussing layouts or technology, define what the website must do for the business and its audience. That objective should shape every later decision—from information architecture to measurement."
      },
      { "id": "h-clarity", "type": "heading", "level": 2, "text": "Clarity is a performance advantage." },
      {
        "id": "p-clarity",
        "type": "paragraph",
        "text": "People should quickly understand what you offer, why it matters, and what to do next. Strong design does not add complexity; it creates order and makes important decisions easier."
      },
      {
        "id": "q-intent",
        "type": "quote",
        "text": "“A high-performing digital experience aligns business intent with audience need.”"
      },
      { "id": "h-evidence", "type": "heading", "level": 2, "text": "Connect experience to evidence." },
      {
        "id": "p-evidence",
        "type": "paragraph",
        "text": "Analytics, user behavior, campaign context, and commercial data should inform ongoing improvements. Launch is not the end of the work. It is the beginning of better information."
      }
    ]'::jsonb,
    '{
      "focusKeyword": "website mistakes",
      "relatedKeywords": ["business growth", "digital credibility"],
      "seoTitle": "5 Common Website Mistakes Hurting Business Growth",
      "metaDescription": "Avoid five common website mistakes that hurt business credibility, slow down mobile visitors, and cost your company valuable inbound leads every month.",
      "coverImageAlt": "Daftar kesalahan umum website bisnis yang menghambat pertumbuhan leads",
      "robots": "index, follow",
      "schemaType": "Article"
    }'::jsonb,
    'published',
    5
  )
ON CONFLICT (slug) DO NOTHING;
