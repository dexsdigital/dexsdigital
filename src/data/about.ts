import type { AboutData, AboutTeamMember } from '@/types'

export const ABOUT_TEAM_DEFAULT: AboutTeamMember[] = [
  { name: 'Mr. AFK', role: 'Founder & CEO Dexs Digital', imageUrl: '/media/team/afrizar-kumar.webp?v=2' },
  { name: 'Mr. WHO', role: 'Chief Finance Officer Dexs', imageUrl: '/media/team/wahyu-handoko.webp?v=2' },
  { name: 'Mr. MHS', role: 'Web Developer & Designer', imageUrl: '/media/team/mahesa-alghifari.webp?v=2' },
  { name: 'Mr. FVH', role: 'Digital Marketing Strategist', imageUrl: '/media/team/falva-fidellilah.webp?v=2' },
  { name: 'Mr. MAM', role: 'Content Writer', imageUrl: '/media/team/aditya-maulana.webp?v=2' },
  { name: 'Mr. ABL', role: 'Customer Service', imageUrl: '/media/team/abdul-latief.webp?v=2' },
]

export const ABOUT_DATA: AboutData = {
  hero: {
    eyebrow: 'ABOUT DEXS',
    title: 'Built on strategy\nDriven by measurable growth',
    text: 'We are a Digital Marketing, Web & Creative Agency helping brands grow through strategy, creative content, and data-driven advertising',
  },
  whoWeAre: {
    eyebrow: 'WHO WE ARE',
    title: 'One integrated system built beyond vanity traffic',
    text: 'Backed by specialist teams across performance ads, creative content, copywriting, and web engineering, our focus goes beyond traffic alone—prioritizing high-quality leads, sales, and long-term brand growth',
  },
  mission: {
    eyebrow: 'OUR MISSION',
    title: 'The right strategy turns ad spend into lasting brand equity',
    text: 'Without strategy, advertising grows expensive and inefficient. We unite strategy, tailored creative, and performance marketing into one integrated system to increase leads & sales, reduce ad costs, and strengthen positioning',
  },
  philosophy: {
    eyebrow: 'OUR PHILOSOPHY',
    title: 'Professional, High Integrity, and Best-in-Class Service',
    items: [
      {
        number: '01',
        title: 'Professional Execution',
        description:
          'Specialist teams executing strategy, web engineering, creative content, and performance ads to rigorous studio standards',
      },
      {
        number: '02',
        title: 'Integrity & Transparency',
        description:
          'Honest metrics, open real-time reporting, and disciplined budget accountability built on mutual trust',
      },
      {
        number: '03',
        title: 'Best-in-Class Service',
        description:
          'Responsive communication, tailored digital solutions, and dedicated long-term partner support',
      },
    ],
  },
  capabilities: [
    'Meta Ads',
    'Google Ads',
    'Commercial Paid',
    'Web Development',
    'SEO/GEO',
    'Ads Creative',
  ],
  teamMembers: ABOUT_TEAM_DEFAULT,
}
