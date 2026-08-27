/**
 * OREV — brand configuration.
 *
 * Single source of truth for brand copy, colour tokens, navigation, product
 * and editorial data. Nothing in this file is invented commerce data:
 * no prices, no discounts, no review counts, no stock or shipping claims,
 * no medical or whitening language. Add those only when they are confirmed.
 *
 * Colour values here mirror styles/tokens.css — keep both in sync.
 */

export const brand = {
  name: 'OREV',
  pronunciation: 'oh-rev',
  meaning: 'Origin Revealed',
  tagline: 'Reveal Your Origin.',
  promise: 'Calm hydration. Clear glow.',
  climate: 'Made for hot, humid days.',
  origin: 'Formulated in Korea.',
  descriptor: 'Korean skincare for hot, humid days.',
  philosophyShort:
    'Rather than trying to change skin, OREV reveals the balance and light that heat, humidity and busy days tend to blur.',
  announcement: 'OREV is coming soon. Join the first ritual.',
  seoDescription:
    'OREV — Korean skincare made for hot, humid days. Water Veil Cream is a lightweight barrier gel cream for calm hydration and a clear glow.',
  established: 2026,
  instagramHandle: '@orev.official',
};

/**
 * Ad measurement. Empty means no tracking script loads at all.
 * Paste the Meta Pixel ID from Events Manager here to switch it on.
 */
export const analytics = {
  metaPixelId: '',
};

/** Colour tokens (mirrors styles/tokens.css). */
export const tokens = {
  bg: '#F5F1EA',
  surface: '#FFFDF9',
  ink: '#183642',
  blue: '#A9C7D3',
  wash: '#E3EFF2',
  coral: '#D88E7B',
  charcoal: '#242424',
  grey: '#D9D7D1',
  olive: '#7F8874',
};

export const nav = {
  primary: [
    { label: 'Shop', href: '/shop' },
    { label: 'Philosophy', href: '/philosophy' },
    { label: 'Journal', href: '/journal' },
    { label: 'About', href: '/about' },
  ],
  footer: [
    {
      title: 'Explore',
      links: [
        { label: 'Shop', href: '/shop' },
        { label: 'Water Veil Cream', href: '/shop/water-veil-cream' },
        { label: 'Philosophy', href: '/philosophy' },
        { label: 'Journal', href: '/journal' },
      ],
    },
    {
      title: 'Brand',
      links: [
        { label: 'About', href: '/about' },
        { label: 'Contact', href: '/about#contact' },
      ],
    },
    {
      title: 'Follow',
      links: [
        // Placeholder — replace with the live profile when it exists.
        { label: 'Instagram', href: '#', placeholder: true },
      ],
    },
  ],
};

/** The three experience pillars shown on the home page. */
export const pillars = [
  {
    word: 'Calm',
    note: 'Feels gentle when skin feels overwhelmed.',
  },
  {
    word: 'Balance',
    note: 'Lightweight hydration without the heavy finish.',
  },
  {
    word: 'Glow',
    note: 'A fresh, healthy-looking finish that lets skin look like skin.',
  },
];

/** Ingredient story — described by the feeling they support, not by claims. */
export const ingredients = [
  {
    name: 'Panthenol',
    role: 'Comfort',
    note: 'A familiar conditioning agent that helps the formula feel soft and settled on skin.',
  },
  {
    name: 'Ceramide NP',
    role: 'Support',
    note: 'A skin-identical lipid, chosen for the cushioned finish it lends the gel-cream.',
  },
  {
    name: 'Beta-Glucan',
    role: 'Hydration',
    note: 'A humectant that carries water through the texture without weight.',
  },
  {
    name: 'Centella Asiatica',
    role: 'Calm',
    note: 'A long-standing favourite in Korean formulation, here for its quiet, unfussy feel.',
  },
];

export const secondaryIngredients = ['Hyaluronic Acid', 'Niacinamide'];

/**
 * Pricing.
 *
 * `amount: null` hides every price on the site. Set an amount and a currency
 * to switch pricing on everywhere at once — needed if you want an ad test to
 * measure purchase intent rather than curiosity.
 */
export const pricing = {
  currency: 'IDR',
  locale: 'id-ID',
  /** @type {Record<string, number|null>} keyed by variant id */
  amounts: {
    'wvc-15': null,
    'wvc-50': null,
  },
};

export function formatPrice(variantId) {
  const amount = pricing.amounts[variantId];
  if (amount === null || amount === undefined) return null;
  return new Intl.NumberFormat(pricing.locale, {
    style: 'currency',
    currency: pricing.currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export const products = [
  {
    slug: 'water-veil-cream',
    brand: brand.name,
    name: 'Water Veil Cream',
    subtitle: 'Lightweight barrier gel cream',
    climateLine: 'Lightweight barrier gel cream for hot, humid days.',
    size: '50 ml',
    sizeAlt: '1.69 fl. oz.',
    status: 'Launching soon',
    shortIntro: 'For skin that wants calm hydration without the weight.',
    description:
      'A featherlight barrier gel cream created for heat, humidity, and everyday skin stress.',
    longDescription:
      'A lightweight barrier gel cream that helps skin feel calm, balanced, and visibly fresh.',
    highlights: [
      'Lightweight gel-cream texture',
      'Comforting hydration',
      'Fresh, non-greasy finish',
    ],
    reasons: [
      {
        title: 'Light enough for humid days',
        note: 'The gel-cream sinks in quickly, so layering it never feels like one step too many.',
      },
      {
        title: 'Comforting when skin feels stressed',
        note: 'A soft, cushioned finish for the hours after sun, air-conditioning and a long commute.',
      },
      {
        title: 'Leaves a fresh, healthy-looking finish',
        note: 'Dewy rather than shiny — the kind of finish that reads as skin, not product.',
      },
    ],
    texture: {
      title: 'The texture',
      quote: 'Cool, cushiony, and quick to disappear.',
      note: 'It starts as a clear gel, thins as you press it in, and finishes like a veil of water rather than a layer of cream.',
    },
    /**
     * Sizes. A trial size exists so an ad test can tell curiosity apart from
     * intent: a small commitment and a full one are different signals.
     */
    variants: [
      { id: 'wvc-15', size: '15 ml', sizeAlt: '0.51 fl. oz.', label: 'Trial size', note: 'About three weeks of nightly use.' },
      { id: 'wvc-50', size: '50 ml', sizeAlt: '1.69 fl. oz.', label: 'Full size', note: 'About two months, morning and night.', default: true },
    ],

    /**
     * Planned formulation, in INCI order. This is the formula as designed —
     * confirm it against the final manufacturing spec before it goes live,
     * and keep percentages and clinical figures off the page entirely.
     */
    fullIngredients: [
      'Water (Aqua)',
      'Glycerin',
      'Dipropylene Glycol',
      'Butylene Glycol',
      'Niacinamide',
      'Panthenol',
      'Betaine',
      '1,2-Hexanediol',
      'Sodium Hyaluronate',
      'Beta-Glucan',
      'Centella Asiatica Extract',
      'Ceramide NP',
      'Hydrogenated Lecithin',
      'Caprylic/Capric Triglyceride',
      'Squalane',
      'Cetearyl Olivate',
      'Sorbitan Olivate',
      'Cetearyl Alcohol',
      'Ammonium Acryloyldimethyltaurate/VP Copolymer',
      'Carbomer',
      'Tromethamine',
      'Allantoin',
      'Xanthan Gum',
      'Disodium EDTA',
      'Ethylhexylglycerin',
    ],
    ingredientNote: 'The final list is confirmed with the production batch at launch.',

    /** Formulation decisions, stated as decisions rather than as claims. */
    formulation: [
      { key: 'No added fragrance', value: 'Nothing is added to make it smell like anything. The formula has a faint, neutral scent of its own.' },
      { key: 'No added colour', value: 'The pale blue cast comes from the gel base itself.' },
      { key: 'No essential oils', value: 'Left out to keep the formula quiet on warm, reactive skin.' },
      { key: 'No alcohol denat.', value: 'Not used to force a fast-dry finish.' },
    ],

    /** Packaging and industrial design. */
    design: {
      title: 'The object',
      lead: 'Designed to be left out on a shelf rather than hidden in a drawer.',
      body: 'A soft-touch matte tube in warm ivory, with a translucent mineral blue cap that reads as water when the light passes through it. One colour of ink, one line of type, and no cellophane.',
      specs: [
        { key: 'Tube', value: 'Soft-touch matte, warm ivory, oval section' },
        { key: 'Cap', value: 'Translucent mineral blue, screw fit' },
        { key: 'Print', value: 'Single ink navy screen print' },
        { key: 'Full size', value: '40 mm × 150 mm, 50 ml' },
        { key: 'Trial size', value: '25 mm × 95 mm, 15 ml' },
        { key: 'Carton', value: 'Uncoated board, unlaminated' },
      ],
    },

    /** Specification table — the questions a considered buyer asks. */
    specs: [
      { key: 'Texture', value: 'Clear sky-blue gel that thins into a cream as you press it in' },
      { key: 'Finish', value: 'Fresh and non-greasy, with no film left to wait out' },
      { key: 'Made for', value: 'Warm, humid days and air-conditioned interiors' },
      { key: 'Skin', value: 'Normal, combination and oily skin; dry skin in hot months' },
      { key: 'When', value: 'Morning and night, as the last step' },
      { key: 'Layering', value: 'Sits under sunscreen and make-up without pilling' },
      { key: 'Formulated in', value: 'Korea' },
    ],

    /** Objections, answered plainly. */
    faq: [
      {
        q: 'Will it feel greasy in humid weather?',
        a: 'That is the specific thing it was built to avoid. It is a gel base rather than an oil-rich cream, so it thins as you press it in and stops being noticeable rather than sitting on top.',
      },
      {
        q: 'Does it pill under sunscreen?',
        a: 'It is designed not to. Give it a moment to settle before sunscreen goes on — in humid weather that is good practice with any moisturiser.',
      },
      {
        q: 'Is one moisturiser enough on its own?',
        a: 'For most people in this climate, yes. A short routine that gets used every day tends to beat a long one that gets abandoned in August.',
      },
      {
        q: 'Is it suitable for oily or combination skin?',
        a: 'It was designed with combination and oily skin in humid weather in mind. Dry skin usually finds it enough in hot months and may want something richer in air conditioning.',
      },
      {
        q: 'When can I actually buy it?',
        a: 'Not yet. Water Veil Cream is in preparation, and nothing is listed as available until it is ready to send. Join the list and you will get one note when it is.',
      },
    ],

    howToUse: [
      'Apply an appropriate amount as the final step of your skincare routine.',
      'Use morning and night as needed.',
      'Press gently into skin rather than rubbing, and let it settle before dressing.',
    ],
    standard: [
      { key: 'Formulated in Korea', value: 'Developed and produced with Korean formulation partners.' },
      { key: 'Made for hot, humid days', value: 'Texture and finish are tuned for heat and humidity first.' },
      { key: 'Lightweight, sensorial care', value: 'A short routine that feels considered rather than clinical.' },
    ],
    gallery: [
      { variant: 'front', alt: 'OREV Water Veil Cream tube on a warm ivory ground, seen from the front.' },
      { variant: 'closeup', alt: 'Close-up of the Water Veil Cream tube shoulder and translucent mineral blue cap.' },
      { variant: 'texture', alt: 'A swatch of the translucent gel-cream texture spreading into a thin veil.' },
      { variant: 'shelf', alt: 'The Water Veil Cream standing on a bathroom shelf in soft daylight.' },
    ],
  },
];

export const journal = [
  {
    slug: 'heavy-creams-humid-weather',
    title: 'Why heavy creams feel wrong in humid weather',
    category: 'Climate',
    readTime: '3 min read',
    date: 'March 2026',
    excerpt:
      'The cream is not necessarily the problem. It was designed for weather that happens somewhere else.',
    visual: 'texture',
    alt: 'An abstract, water-like texture in light blue wash.',
    body: [
      { type: 'p', text: 'Most of the moisturisers on shelves across Asia were developed with a cold, dry winter in mind. That is air which pulls water out of skin all day, and against it a thick, sealing layer is doing real work.' },
      { type: 'p', text: 'Wear the same texture in Jakarta in March and the job has already been done for it. The air is carrying the water. What is left of the product is the layer itself — sitting there, taking its time, the thing you can feel on your face until lunch.' },
      { type: 'pull', text: 'Heavy, sticky, coated. It is the most common reason a perfectly good cream ends up unfinished at the back of a shelf.' },
      { type: 'h2', text: 'Damp is not the same as comfortable' },
      { type: 'p', text: 'Two sensations get confused here. Skin can be visibly shiny and still feel tight — water on the surface, not much holding it there. The intuitive response is to reach for something richer, which usually makes the coated feeling worse without touching the tight one.' },
      { type: 'h2', text: 'What to pay attention to instead' },
      {
        type: 'list',
        items: [
          'How long it takes to disappear. If you are still waiting after a minute, it is too much for the day ahead.',
          'How it feels at hour three, not at hour zero. Almost everything feels fine on application.',
          'Whether sunscreen goes over it without pilling or sliding.',
          'Whether you actually reach for it again tomorrow morning.',
        ],
      },
      { type: 'p', text: 'A lighter texture is not a compromise in this climate. It is the format that matches the weather. Water Veil Cream was built from that starting point rather than adapted towards it.' },
    ],
  },
  {
    slug: 'what-skin-barrier-means',
    title: 'What "skin barrier" actually means',
    category: 'Basics',
    readTime: '4 min read',
    date: 'April 2026',
    excerpt:
      'The phrase is on every label now. Here is the plain version, without the diagram.',
    visual: 'closeup',
    alt: 'A close crop of the matte ivory tube and its translucent mineral blue cap.',
    body: [
      { type: 'p', text: 'The outermost part of skin is a thin layer of cells held together by lipids — fats, arranged in sheets. The usual comparison is a brick wall: cells as the bricks, lipids as the mortar. Its work is unglamorous and important. Keep water in, keep irritants out.' },
      { type: 'p', text: 'When people say a barrier is compromised, they mean the mortar has thinned in places. Water leaves faster than it should, and things that would normally stay on the surface get a little further in. You never see the layer. You notice the consequences.' },
      { type: 'h2', text: 'What it tends to feel like' },
      {
        type: 'list',
        items: [
          'Tightness after cleansing that does not settle on its own',
          'Products that were unremarkable for months now sting for a moment',
          'Skin that reads oily and dehydrated at the same time',
          'Redness that comes and goes with the weather',
        ],
      },
      { type: 'pull', text: 'A barrier is not something you fix once. It is a condition you keep, mostly by doing less to it.' },
      { type: 'h2', text: 'The unglamorous part' },
      { type: 'p', text: 'Most of what helps is subtraction. Shorter routines, gentler cleansing, fewer actives at once, and enough time between changes to tell what actually did something.' },
      { type: 'p', text: 'Adding a fifth step to a routine that is already irritating skin is the most common mistake, and an easy one to make, because it feels like effort. Doing less rarely feels like you are doing anything.' },
      {
        type: 'note',
        text: 'This is general information, not medical advice. Skin that is genuinely inflamed, painful, or not settling is a conversation for a dermatologist rather than a shopping decision.',
      },
    ],
  },
  {
    slug: 'layering-in-hot-climates',
    title: 'How to layer skincare in hot climates',
    category: 'Routine',
    readTime: '3 min read',
    date: 'May 2026',
    excerpt:
      'Fewer layers, in an order that lets each one dry. That is most of it.',
    visual: 'shelf',
    alt: 'A quiet bathroom shelf holding a single tube in soft daylight.',
    body: [
      { type: 'p', text: 'Layering advice is usually written for a climate where evaporation is slow and every layer stays where you put it. In heat and humidity the same routine takes longer to settle, and each extra step is one more thing that has to dry before sunscreen goes on top.' },
      { type: 'p', text: 'By the time you are out of the door it is thirty-two degrees and none of it has sunk in.' },
      { type: 'h2', text: 'A morning that works' },
      {
        type: 'list',
        items: [
          'Cleanse — or just rinse with water, if skin is already comfortable.',
          'One water-based step, if you use one. Give it a moment.',
          'One moisturiser. A gel texture in this weather.',
          'Sunscreen, generously, and last.',
        ],
      },
      { type: 'p', text: 'Three or four steps is not a lesser routine. It is the number of steps that will still be dry when you need them to be.' },
      { type: 'h2', text: 'The evening is where the room is' },
      { type: 'p', text: 'Anything richer, or anything you want to give time to, fits better at night. No sunscreen over the top, no commute, and hours for it to settle. Splitting a routine this way usually beats trying to compress it all into one humid morning.' },
      { type: 'h2', text: 'Air conditioning changes the answer' },
      { type: 'p', text: 'A day spent between a cold office and a hot street is two climates, not one. Skin can feel tight indoors and shiny outdoors within the same hour. A lighter base you can go back over is more flexible than a heavy one you cannot.' },
    ],
  },
  {
    slug: 'what-healthy-glow-means',
    title: 'What "healthy glow" actually means',
    category: 'Point of View',
    readTime: '4 min read',
    date: 'June 2026',
    excerpt:
      'Glow is sold as a finish you apply. It is more useful as something you notice.',
    visual: 'front',
    alt: 'The Water Veil Cream tube on a warm ivory ground.',
    body: [
      { type: 'p', text: 'Glow is one of the most used and least defined words in skincare. It has been attached to highlighters, to oils, to filters, and to a particular kind of photograph taken in a particular kind of light.' },
      { type: 'p', text: 'Strip the marketing away and something simpler is left. When people say skin looks healthy, they usually mean it looks even in tone, comfortable rather than tight, and softly reflective instead of flat or greasy.' },
      { type: 'h2', text: 'Reflective, not shiny' },
      { type: 'p', text: 'Shine and glow are easy to confuse because both involve light. Shine sits in patches — the forehead at midday, the sides of the nose. Glow is more even, and it comes from a surface smooth enough to bounce light in one direction rather than scatter it.' },
      { type: 'pull', text: 'A healthy-looking finish is mostly a matter of comfort and evenness, not of adding light on top.' },
      { type: 'p', text: 'Which is why it so often disappears in hot weather. Heat and humidity push skin towards the patchy end: slick in some places, dull in others. The remedy is rarely more product. It is a lighter, more even one.' },
      { type: 'h2', text: 'Letting skin look like skin' },
      { type: 'p', text: 'There is a version of glow that is slightly unreachable — the airbrushed, sourceless light of a campaign image. And there is the version you can live with: skin that feels calm, looks like itself, and does not need correcting before you leave the house.' },
      { type: 'p', text: `${brand.name} is built around the second one.` },
    ],
  },
];

/**
 * The founder note. The strongest thing a pre-launch brand can say is why it
 * exists, in plain words — so this runs on the home page and again in full on
 * the philosophy page.
 */
export const note = {
  eyebrow: 'Our note',
  title: 'Why we made it',
  lead: 'Skincare does not need more. It needs choices that suit the weather you actually live in.',
  body: [
    'Almost everything on the shelf was formulated for a cold, dry winter. Ours is not.',
    'We started from a different question: what does skin need after a day of heat, humidity, air-conditioning and a long commute home? The answer was never more product.',
    'Lighter is the easy part. Thin a formula down far enough and it vanishes on contact, along with any reason to use it. The work was in lighter that still feels like it did something an hour later, in weather that does not cooperate.',
  ],
  closing:
    'So OREV starts with one product rather than a range. A second only when there is one worth making.',
};

/** Home: the three-beat description of how the texture behaves. */
export const textureSteps = [
  { step: '01', title: 'Apply', note: 'A clear gel, cool on contact.' },
  { step: '02', title: 'Absorbs', note: 'Thins as you press it in, and stops being noticeable.' },
  { step: '03', title: 'Fresh finish', note: 'No film to wait out before sunscreen.' },
];

/** Home: the routine section — permission to keep it short. */
export const routine = {
  eyebrow: 'The routine',
  title: 'One step is enough to start.',
  lead: 'A routine does not have to be long to be a routine. Begin with the one thing your skin asks for in this climate, and add only what you miss.',
  steps: [
    { title: 'Cleanse', note: 'Or rinse with water, if skin is already comfortable.' },
    { title: 'Moisturise', note: 'One gel-cream, pressed in rather than rubbed.' },
    { title: 'Protect', note: 'Sunscreen in the morning, generously, and last.' },
  ],
};

/** Philosophy page content. */
export const philosophy = {
  statement: 'We do not chase a different face.\nWe reveal the balance already there.',
  intro:
    'OREV begins with the belief that skincare should make real skin feel more like itself.',
  chapters: [
    {
      title: 'Origin Revealed',
      body: [
        'OREV is short for Origin Revealed. The name describes a direction rather than a promise: work with what skin already does well, and remove what gets in the way.',
        'Heat, humidity, air-conditioning and long days blur that baseline. Most people do not need their skin rebuilt. They need it to feel like itself again by early evening.',
      ],
    },
    {
      title: 'Designed for the climate, not despite it',
      body: [
        'Much of the skincare that reaches South-East Asia was formulated for cooler, drier air and then shipped unchanged. Textures that feel generous in a Seoul winter can feel like a layer of film in Jakarta in April.',
        'We start from the opposite end. The climate is the brief: how a product behaves at thirty-two degrees and eighty percent humidity is the first thing we test for, not the last.',
      ],
    },
    {
      title: 'Quiet by design',
      body: [
        'We avoid the language of transformation — the overnight fix, the promise that one bottle can rewrite a face. It sets an expectation that skin cannot keep, and it quietly suggests that an ordinary face is a problem to be solved.',
        'What we can offer is a considered formula, an honest description of how it feels, and a routine short enough to keep.',
      ],
    },
  ],
  values: [
    { key: 'Balance', value: 'A formula should settle skin rather than argue with it.' },
    { key: 'Calm', value: 'Restraint in the texture, in the packaging, and in the words on it.' },
    { key: 'Glow', value: 'The finish we aim for is a healthy-looking one, not an added shine.' },
    { key: 'Honesty', value: 'We describe what a product feels like. Claims we cannot support, we leave out.' },
  ],
};

/** About page content. */
export const about = {
  intro:
    'OREV is a Korean skincare brand made for hot, humid days — beginning with one product and a small set of ideas.',
  story: [
    'OREV was formed around a simple observation: the skincare people love in Korea does not always translate to the heat of Jakarta, Ho Chi Minh City or Kuala Lumpur. The formulation craft travels beautifully. The textures often do not.',
    'So we began with texture. Water Veil Cream was developed as a barrier gel-cream light enough to wear through a humid day, with the comforting finish of a Korean moisturiser and none of the weight.',
    'We are at the beginning. One product, a point of view, and a launch still ahead of us.',
  ],
  contact: [
    { label: 'General', value: 'hello@orev.example', href: 'mailto:hello@orev.example', placeholder: true },
    { label: 'Press', value: 'press@orev.example', href: 'mailto:press@orev.example', placeholder: true },
    { label: 'Instagram', value: brand.instagramHandle, href: '#', placeholder: true },
  ],

  /**
   * Said out loud rather than hidden behind an empty screen. Every line here
   * is a thing that genuinely does not exist yet — keep it honest, and delete
   * each line as the thing becomes real.
   */
  notYet: {
    title: 'What is not here yet',
    lead: 'This site is ahead of the product. Rather than mock things up, here is exactly what is missing.',
    items: [
      { key: 'No price', value: 'Pricing is not set. Nothing on the site guesses at one.' },
      { key: 'No checkout', value: 'Payment is not connected. The bag is there to hold your place, not to sell.' },
      { key: 'No shipping or stock', value: 'Where and when OREV can be sent is not decided, so we do not claim it.' },
      { key: 'No reviews', value: 'Nobody has used the cream yet. There is nothing honest to show.' },
      { key: 'No certifications', value: 'Testing and certification claims wait until they are on paper.' },
    ],
  },
};

export const copy = {
  homeMessagesTitle: 'Made for real skin',
  homeMessagesNote:
    'Three things we ask of every OREV formula, in the order skin tends to ask for them.',
  ingredientsTitle: 'Thoughtfully chosen, simply explained.',
  ingredientsNote:
    'A short list, described by how it feels rather than what it promises.',
  textureLine: 'Hydration that disappears into skin.',
  textureSubline: 'No heavy finish. No unnecessary noise.',
  journalTitle: 'Skin, and the weather it lives in.',
  journalNote: 'What we read, argued about, and eventually built a gel-cream around.',

  shopTitle: 'Everything we make.',
  shopNote:
    'A short list on purpose. We add a product when there is one worth adding, not when the shelf looks empty.',
  shopPendingTitle: 'The first product is on its way.',
  shopPendingNote:
    'Water Veil Cream is in preparation. Nothing is listed as available until it is genuinely ready to send to somebody.',
  newsletterTitle: 'The first OREV ritual is almost here.',
  newsletterNote:
    'Join the list for the launch of Water Veil Cream. One note when it is ready — nothing else.',
  newsletterSuccess: "You're on the list.",
  bagAdded: 'Added to your bag.',
  notifySuccess: 'We will let you know.',
  pricePending: 'Pricing announced at launch.',
};

export const getProduct = (slug) => products.find((p) => p.slug === slug);
export const getArticle = (slug) => journal.find((a) => a.slug === slug);
