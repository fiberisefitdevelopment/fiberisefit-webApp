export type PackPdpContent = {
  navLabel: string
  eyebrow: string
  name: string
  tagline: string
  servings: string
  intro: string
  fallbackImage: string
  claims: string[]
  trust: { label: string }[]
  story: { title: string; body: string[] }
  duration: { title: string; body: string[] }
  band?: { title: string; body: string[] }
  ingredients: { name: string; body: string }[]
  suitedFor: string[]
  science: { title: string; body: string }[]
  faqs: { q: string; a: string }[]
}

const TRUST = [
  { label: 'Patented Lean-X blend' },
  { label: 'Prebiotic + probiotic' },
  { label: 'Third-party tested' },
  { label: 'Free shipping PAN India' },
]

const INGREDIENTS = [
  {
    name: 'Soluble dietary fiber',
    body: 'Forms a gentle gel that supports fullness and helps you manage portion size at meals.',
  },
  {
    name: 'Lactobacillus gasseri',
    body: 'A probiotic strain included to support gut balance alongside the fiber ritual.',
  },
  {
    name: 'L-Carnitine L-Tartrate',
    body: 'Included to support metabolic efficiency during a calorie-aware routine.',
  },
  {
    name: 'L-Tyrosine',
    body: 'An amino acid included to support mental clarity when you are eating with more control.',
  },
]

export const PACK_PDP: Record<string, PackPdpContent> = {
  'starter-pack': {
    navLabel: 'Starter Pack',
    eyebrow: '7-day trial',
    name: 'FYBER Starter Pack',
    tagline: 'A short window to feel the ritual.',
    servings: '7 sachets',
    fallbackImage: '/catalog/transformation-pack-desktop.webp',
    intro:
      'FYBER Starter Pack is a 7-sachet introduction to the daily fiber ritual. Mix it 60 minutes before a meal, notice quieter hunger, and decide if a longer pack fits your routine — without stimulants or a complicated plan.',
    claims: [
      'Try it for 7 days',
      'Helps control cravings',
      'Supports natural satiety',
      'Aids everyday gut comfort',
      'No stimulants',
      'Easy sachet ritual',
    ],
    trust: TRUST,
    story: {
      title: 'Start small, eat with more control',
      body: [
        'The Starter Pack is not a full reset. It is seven days of the same simple act: mix, wait, eat. Soluble fiber forms a gentle gel so meals feel enough sooner.',
        'Use it to learn the timing — 60 minutes before a main meal — and to notice how your evenings feel when hunger is quieter.',
      ],
    },
    duration: {
      title: 'What seven consistent days can change',
      body: [
        'A week is long enough to practice the ritual until it stops feeling new. Many people notice less evening bloating and fewer automatic snacks when they take FYBER with enough water, every day.',
        'If the routine feels easy, move to 30 days. Longer use is where portion size, cravings, and gut comfort usually settle into a new normal — the Starter Pack is how you check that the ritual belongs in your day.',
      ],
    },
    ingredients: INGREDIENTS,
    suitedFor: [
      'First-time FYBER users',
      'People who want to test flavour and timing',
      'Anyone easing into a stimulant-free fiber ritual',
      'Those not ready for a 30-day pack yet',
    ],
    science: [
      {
        title: 'Satiety in a single meal',
        body: 'Taken with water before eating, soluble fiber can increase fullness so the next plate is easier to finish with control.',
      },
      {
        title: 'A trial, not a crash plan',
        body: 'Seven sachets let you learn mix, wait, and hydrate — the same steps you will keep if you continue.',
      },
      {
        title: 'Then extend the window',
        body: 'Healthier routines form when the same act repeats. After a week, a 30- or 90-day pack is how the habit has time to stick.',
      },
    ],
    faqs: [
      {
        q: 'How do I take the Starter Pack?',
        a: 'Mix one sachet in 200 ml of water, drink it 60 minutes before a meal, once a day for 7 days. Stay hydrated.',
      },
      {
        q: 'Who is the Starter Pack for?',
        a: 'First-time FYBER users who want to learn the mix–wait–eat timing and try flavour before a 30-day pack.',
      },
      {
        q: 'What should I do after 7 days?',
        a: 'If the ritual feels easy, move to the Transformation Pack (30 days). A week is a trial; longer use is where cravings and portions usually settle.',
      },
    ],
  },
  'transformation-pack': {
    navLabel: 'Transformation Pack',
    eyebrow: '30-day ritual',
    name: 'FYBER Transformation Pack',
    tagline: 'For quieter cravings and lighter meals.',
    servings: '30 sachets',
    fallbackImage: '/catalog/transformation-pack-desktop.webp',
    intro:
      'FYBER Transformation Pack is a 30-sachet daily fiber ritual designed to help you feel full sooner, eat with more control, and stay consistent — without stimulants or complicated diets. Each sachet mixes into water and supports satiety, gut comfort, and steadier energy as part of a 30-day routine.',
    claims: [
      'Helps control cravings',
      'Supports natural satiety',
      'Aids everyday gut comfort',
      'Encourages steadier energy',
      'No stimulants',
      'Built for a 30-day routine',
    ],
    trust: TRUST,
    story: {
      title: 'Make room for control',
      body: [
        'Most plates are not the problem. Portions quietly grow when hunger stays loud. FYBER is mixed 60 minutes before a meal so soluble fiber can form a gentle gel, slow the rush of hunger, and help you stop when you are full.',
        'The Transformation Pack is the 30-day version of that ritual: one sachet, water, wait, eat. It is made for people who want a calmer start — not another extreme plan.',
      ],
    },
    duration: {
      title: 'A month is where the routine becomes ordinary',
      body: [
        'In the first days, FYBER is a reminder before meals. By week two, mixing a sachet is often just part of the afternoon. That is the point: appetite control works when it is boring and daily, not dramatic.',
        'Over 30 days, quieter cravings, lighter mornings, and less bloating have time to show up together. Gut comfort and portion size tend to improve when fiber, water, and meal timing stay consistent — which is why this pack is sized for a full month, not a weekend.',
      ],
    },
    ingredients: INGREDIENTS,
    suitedFor: [
      'Adults who want a 30-day start to appetite control',
      'People who snack when meals do not keep them full',
      'Anyone looking for a stimulant-free daily ritual',
      'Those who prefer sachets over pills or powders',
    ],
    science: [
      {
        title: 'Satiety through fiber',
        body: 'Soluble fiber can increase fullness and help reduce how much you eat at the next meal when taken with enough water.',
      },
      {
        title: 'Gut-first formulation',
        body: 'Prebiotic fiber and probiotic support are paired so the ritual is about comfort as much as control.',
      },
      {
        title: 'A 30-day window',
        body: 'The Transformation Pack is sized for a month of consistency — enough time to notice quieter cravings and a steadier routine.',
      },
    ],
    faqs: [
      {
        q: 'How do I take the Transformation Pack?',
        a: 'Mix one sachet in 200 ml of water, drink it 60 minutes before a meal, 1–2 times daily. The pack has 30 sachets in assorted flavours.',
      },
      {
        q: 'Why 30 days instead of 7?',
        a: 'A week teaches timing. A month makes the ritual ordinary. Quieter cravings, lighter meals, and less bloating need consistent fiber, water, and meal timing — which is why this pack is a full month.',
      },
      {
        q: 'Which flavours are in this pack?',
        a: 'Assorted. Mix with water; unflavoured in water is also an option if you prefer it plain.',
      },
    ],
  },
  'ultimate-pack': {
    navLabel: 'Ultimate Pack',
    eyebrow: '90 days + LYTE band',
    name: 'FYBER Ultimate Pack',
    tagline: 'The full ritual, with movement you can see.',
    servings: '90 sachets · LYTE Fit Band',
    fallbackImage: '/catalog/ultimate-pack-desktop.webp',
    intro:
      'FYBER Ultimate Pack is 90 sachets of the daily fiber ritual plus a complimentary LYTE Fit Band. FYBER helps you feel full sooner; LYTE helps you stay honest with steps, meals, and rest — so the 90-day window is appetite and activity together, not sachets alone.',
    claims: [
      '90-day fiber ritual',
      'Includes LYTE Fit Band',
      'Helps control cravings',
      'Supports gut comfort',
      'Pairs meals with movement',
      'No stimulants',
    ],
    trust: TRUST,
    story: {
      title: 'Ninety days to let the body catch up',
      body: [
        'FYBER’s own arc is simple: notice satiety early, refine how you eat over months. The Ultimate Pack covers that full window without reordering, so the gel-before-meals habit never breaks.',
        'Assorted flavours keep the ritual from going stale. The LYTE band is included so daily movement sits next to daily sachets — the two things that make a calorie-aware routine easier to keep.',
      ],
    },
    duration: {
      title: 'Why longer use changes more than a short trial',
      body: [
        'Seven days teaches timing. Thirty days makes the ritual ordinary. Ninety days is when meal size, snack frequency, and gut comfort usually have enough repetition to feel like your new baseline — not a two-week experiment.',
        'Taken daily with water, soluble fiber keeps supporting fullness; prebiotic and probiotic support have a longer stretch to work alongside that. Energy through the afternoon often feels steadier when you are not swinging between hunger and overeating. That is the health case for staying on FYBER for a full season, not a sample.',
      ],
    },
    band: {
      title: 'How FYBER works with the LYTE Fit Band',
      body: [
        'FYBER handles the plate: mix a sachet 60 minutes before a meal so you arrive less hungry. LYTE handles the day around the plate — steps, activity, and a nudge to move so the calorie-aware ritual is not only about eating less.',
        'Wear the band through the 90 days. Let it show whether rest days and meal days still include walking. FYBER is not a tracker and LYTE is not a fiber sachet; together they cover satiety and movement, which is how a 90-day reset stays honest.',
        'You do not need a complicated app routine. One sachet, enough water, and a band that makes daily activity visible is the whole pairing.',
      ],
    },
    ingredients: INGREDIENTS,
    suitedFor: [
      'People who want a defined 90-day body shift',
      'Anyone who likes tracking steps with their meals',
      'Those who do not want to reorder mid-reset',
      'Adults pairing appetite control with daily movement',
    ],
    science: [
      {
        title: 'Satiety, then time',
        body: 'Fiber still works meal by meal. Ninety days simply gives that meal-level control enough days to change the pattern of how you eat.',
      },
      {
        title: 'Movement next to fullness',
        body: 'Appetite control is easier to keep when daily activity is visible. The LYTE band is included so walking and rest are not guesswork.',
      },
      {
        title: 'Gut comfort over a season',
        body: 'Prebiotic fiber and probiotic support are meant for regular use. A 90-day pack is built for that regularity.',
      },
    ],
    faqs: [
      {
        q: 'What is included in the Ultimate Pack?',
        a: '90 FYBER sachets (assorted flavours) and a complimentary LYTE Fit Band. Mix one sachet in 200 ml of water 60 minutes before a meal, 1–2 times daily. Wear the band to track movement with the ritual.',
      },
      {
        q: 'Do I need the LYTE band for FYBER to work?',
        a: 'No. FYBER works as a fiber ritual on its own. The band is so you can see activity while you eat with more control — it supports the 90 days, it does not replace the sachet.',
      },
      {
        q: 'Why 90 days?',
        a: 'Seven days is a trial, 30 days makes it routine, 90 days is when meal size, snacks, and gut comfort usually have enough repetition to feel like a new baseline.',
      },
    ],
  },
  'elite-pack': {
    navLabel: 'Elite Pack',
    eyebrow: '120-day supply',
    name: 'FYBER Elite Pack',
    tagline: 'The longest ritual, so the habit never breaks.',
    servings: '120 sachets',
    fallbackImage: '/catalog/elite-pack-desktop.webp',
    intro:
      'FYBER Elite Pack is 120 sachets for people who already know the ritual and do not want a gap. Four months of the same mix-wait-eat act supports lasting appetite control, gut comfort, and a routine that no longer needs a restart.',
    claims: [
      '120-day supply',
      'Best long-term value',
      'Helps control cravings',
      'Supports gut comfort',
      'No reorder gap',
      'No stimulants',
    ],
    trust: TRUST,
    story: {
      title: 'Stay on it long enough for the habit to hold',
      body: [
        'Elite is not a first pack. It is for when FYBER already fits your day and running out would break the only part that works: consistency.',
        'Four months of sachets means the gel before meals stays in place through travel, work weeks, and the stretch where most people would otherwise skip a reorder and slide back into loud hunger.',
      ],
    },
    duration: {
      title: 'Longer use is how routines — and health — settle',
      body: [
        'Appetite is trained by repetition. When FYBER is taken before meals for months, smaller portions and fewer snack windows become the default, not a rule you have to remember.',
        'Gut comfort, steadier energy, and weight that does not yo-yo are more likely when fiber intake, hydration, and meal timing stay uninterrupted. A 120-day pack is built for that continuity: the same Lean-X ritual, every day, long enough that your body is not starting over each month.',
        'You still eat food you like. You still move. Elite simply removes the supply break that undoes both.',
      ],
    },
    ingredients: INGREDIENTS,
    suitedFor: [
      'People who already like FYBER and hate running out',
      'Anyone past the trial phase who wants continuity',
      'Adults building a long-term, stimulant-free routine',
      'Those who want the best per-sachet value over four months',
    ],
    science: [
      {
        title: 'Habits need an unbroken line',
        body: 'Satiety cues fade when the ritual stops. A 120-day pack is sized so you are not forced to pause while a new order arrives.',
      },
      {
        title: 'Gut support over months',
        body: 'Prebiotic fiber and probiotic support are everyday ingredients. They belong in a long stretch of use, not a one-week sample.',
      },
      {
        title: 'Control without a restart',
        body: 'The health benefit of Elite is less about a new mechanism and more about time: the same fiber gel, the same meal window, repeated until it is simply how you eat.',
      },
    ],
    faqs: [
      {
        q: 'How do I take the Elite Pack?',
        a: 'Mix one sachet in 200 ml of water, drink it 60 minutes before a meal, 1–2 times daily. 120 sachets cover about four months.',
      },
      {
        q: 'Does Elite include a LYTE band?',
        a: 'No. The LYTE Fit Band comes with the Ultimate Pack. Elite is 120 sachets so the FYBER supply does not break.',
      },
      {
        q: 'Who is Elite for?',
        a: 'People who already use FYBER and do not want a gap. It is the longest supply, not a first pack.',
      },
    ],
  },
}

export const THEMED_PACK_SLUGS = ['starter-pack', 'transformation-pack', 'ultimate-pack', 'elite-pack'] as const

export function themedPackContentSlug(slug: string): string | null {
  const normalized = (slug || '').toLowerCase()
  if ((THEMED_PACK_SLUGS as readonly string[]).includes(normalized)) return normalized
  if (normalized === 'transformation-pack-1' || normalized.startsWith('transformation-pack-')) {
    return 'transformation-pack'
  }
  if (normalized.startsWith('starter-pack-')) return 'starter-pack'
  if (normalized.startsWith('ultimate-pack-')) return 'ultimate-pack'
  if (normalized.startsWith('elite-pack-')) return 'elite-pack'
  return null
}

export function isThemedPackSlug(slug: string): boolean {
  return themedPackContentSlug(slug) !== null
}

export function getPackPdp(slug: string): PackPdpContent {
  const key = themedPackContentSlug(slug) ?? slug
  return PACK_PDP[key] ?? PACK_PDP['transformation-pack']
}
