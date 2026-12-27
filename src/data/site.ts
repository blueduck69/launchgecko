export interface ShippedUpdate {
  id: string;
  productId: string;
  version: string;
  description: string;
  hoursAgo: number;
}

export interface ActivityItem {
  id: string;
  founderId: string;
  productId: string;
  action: string;
  minutesAgo: number;
}

export interface CommunityPost {
  id: string;
  authorId: string;
  title: string;
  body: string;
  tag: 'Launch story' | 'Feedback wanted' | 'Ask me anything' | 'Show & tell' | 'Growth' | 'Design';
  productId?: string;
  likes: number;
  replies: number;
  hoursAgo: number;
}

export interface Collection {
  slug: string;
  title: string;
  description: string;
  curatorId: string;
  accent: 'cobalt' | 'yellow' | 'orange' | 'lime';
  productSlugs: string[];
}

export interface NotificationItem {
  id: string;
  type: 'comment' | 'upvote' | 'follow' | 'milestone' | 'system';
  title: string;
  body: string;
  hoursAgo: number;
  read: boolean;
  link: string;
  linkLabel: string;
}

/** Demo updates shown in "Recently Shipped" and on product pages. */
export const shippedUpdates: ShippedUpdate[] = [
  {
    id: 'u1',
    productId: 'p_004',
    version: 'v1.4',
    description: 'Action items can now sync to your calendar and Notion.',
    hoursAgo: 2,
  },
  {
    id: 'u2',
    productId: 'p_023',
    version: 'v2.1',
    description: 'Pull request previews now support monorepos out of the box.',
    hoursAgo: 5,
  },
  {
    id: 'u3',
    productId: 'p_072',
    version: 'v1.8',
    description: 'Added send-time suggestions and a calmer newsletter editor.',
    hoursAgo: 9,
  },
  {
    id: 'u4',
    productId: 'p_005',
    version: 'v0.9',
    description: 'Shared prompt folders and CSV exports are now live.',
    hoursAgo: 18,
  },
  {
    id: 'u5',
    productId: 'p_058',
    version: 'v1.2',
    description: 'Six new font pairing packs for editorial layouts.',
    hoursAgo: 26,
  },
  {
    id: 'u6',
    productId: 'p_107',
    version: 'v2.0',
    description: 'A new goals view and noticeably faster dashboards.',
    hoursAgo: 34,
  },
];

/** Demo activity shown in the Founder Activity sidebar and founder profiles. */
export const founderActivity: ActivityItem[] = [
  {
    id: 'a1',
    founderId: 'f_maya',
    productId: 'p_004',
    action: 'replied to feedback on',
    minutesAgo: 18,
  },
  {
    id: 'a2',
    founderId: 'f_ethan',
    productId: 'p_023',
    action: 'shipped an update to',
    minutesAgo: 65,
  },
  {
    id: 'a3',
    founderId: 'f_priya',
    productId: 'p_099',
    action: 'reached 400 upvotes on',
    minutesAgo: 124,
  },
  {
    id: 'a4',
    founderId: 'f_ruth',
    productId: 'p_071',
    action: 'replied to feedback on',
    minutesAgo: 241,
  },
  {
    id: 'a5',
    founderId: 'f_sara',
    productId: 'p_107',
    action: 'shipped an update to',
    minutesAgo: 370,
  },
];

export const communityPosts: CommunityPost[] = [
  {
    id: 'c1',
    authorId: 'f_maya',
    title: 'What I learned from 200 replies to one feedback question',
    body: 'I asked Quillwise users, “What almost stopped you from finishing your first meeting summary?” The answers had almost nothing to do with AI quality. People wanted to know where their notes were stored and how to delete them. I rewrote the onboarding around those two answers and activation went up the next week. Sharing the full question list in case it helps someone else.',
    tag: 'Growth',
    productId: 'p_004',
    likes: 128,
    replies: 34,
    hoursAgo: 3,
  },
  {
    id: 'c2',
    authorId: 'f_ethan',
    title: 'Show & tell: a calmer way to preview pull requests',
    body: 'Patchpine started because our team kept asking “which URL has the latest build?” in chat. I built a tiny dashboard that gives every pull request one tidy preview link and removes it on merge. I would love feedback on the empty state and the first-run experience. Be honest, I can take it.',
    tag: 'Feedback wanted',
    productId: 'p_023',
    likes: 94,
    replies: 27,
    hoursAgo: 6,
  },
  {
    id: 'c3',
    authorId: 'f_ruth',
    title: 'Your headline is probably describing your product, not your customer',
    body: 'Most landing pages I review open with what the product is. The pages that convert open with a moment the visitor recognises. Instead of “AI-powered meeting notes”, try “Stop rewriting meeting notes at 6pm.” Same product, clearer promise. What is the one line on your homepage that gets the most questions?',
    tag: 'Growth',
    likes: 211,
    replies: 58,
    hoursAgo: 11,
  },
  {
    id: 'c4',
    authorId: 'f_priya',
    title: 'Ask me anything: building an edtech product without chasing schools',
    body: 'I spent six years in classrooms before building LessonLoom. I chose to sell directly to teachers and tutors instead of running a long school sales cycle. Happy to answer questions about pricing, teacher feedback loops or deciding what not to build.',
    tag: 'Ask me anything',
    productId: 'p_099',
    likes: 76,
    replies: 23,
    hoursAgo: 18,
  },
  {
    id: 'c5',
    authorId: 'f_nia',
    title: 'I removed every streak from my habit app. Here is what happened.',
    body: 'Streaks brought people back, but they also brought guilt. I replaced them with a simple weekly view and a soft reset button. Daily active use dipped 4% in week one, then came back stronger and support emails about “losing my streak” disappeared. Would you try a habit product without streaks?',
    tag: 'Launch story',
    productId: 'p_105',
    likes: 163,
    replies: 41,
    hoursAgo: 27,
  },
  {
    id: 'c6',
    authorId: 'f_zoe',
    title: 'How much of your brand voice should live inside the product?',
    body: 'I am designing the empty states for FormFoundry and keep going back and forth between “friendly and playful” and “calm and professional”. Founders who have thought about this: where did you land, and what changed your mind?',
    tag: 'Design',
    productId: 'p_003',
    likes: 52,
    replies: 19,
    hoursAgo: 34,
  },
  {
    id: 'c7',
    authorId: 'f_kenji',
    title: 'A tiny tool is a feature, not a limitation',
    body: 'TinyQueue does one thing: run background jobs reliably. I stopped adding features when a customer asked for a full admin panel. Saying no kept the setup under five minutes and the docs under one page. What is the feature you are proudest of not building?',
    tag: 'Launch story',
    productId: 'p_029',
    likes: 188,
    replies: 46,
    hoursAgo: 42,
  },
  {
    id: 'c8',
    authorId: 'f_daniel',
    title: 'Show & tell: property estimates that show their working',
    body: 'MyPropWorth gives a single estimate, but also shows which nearby sales and trends pushed it up or down. It is the first product I have launched on LaunchGecko and the feedback here already reshaped the results page. Curious what else you would want to see before talking to an agent.',
    tag: 'Show & tell',
    productId: 'p_001',
    likes: 87,
    replies: 22,
    hoursAgo: 49,
  },
  {
    id: 'c9',
    authorId: 'f_amara',
    title: 'The 15-minute weekly ops review that keeps small teams sane',
    body: 'Every Friday I block fifteen minutes to answer three questions: what broke, what almost broke, and what can be automated next. I turned the ritual into a template inside TriageTide. It is not glamorous, but it has saved us more time than any growth tactic this year.',
    tag: 'Growth',
    productId: 'p_041',
    likes: 64,
    replies: 14,
    hoursAgo: 56,
  },
  {
    id: 'c10',
    authorId: 'f_ines',
    title: 'What makes a community feel alive in the first 50 members?',
    body: 'I have run communities of every size, and the first fifty are always the hardest. My rule: never let a new member’s introduction go unanswered for more than an hour. I am collecting other small rituals for ForumFolk. What has worked in your community?',
    tag: 'Feedback wanted',
    productId: 'p_095',
    likes: 71,
    replies: 31,
    hoursAgo: 68,
  },
];

export const collections: Collection[] = [
  {
    slug: 'solo-founders-first-1k',
    title: 'The solo founder’s first $1k stack',
    description:
      'Eight focused tools that help one person find an idea, launch it, get paid and learn what is working. No bloated suites, no enterprise contracts.',
    curatorId: 'f_amara',
    accent: 'cobalt',
    productSlugs: [
      'draftdock',
      'waitlistwren',
      'launchlemon',
      'hookharbor',
      'mailmeadow',
      'metricmole',
      'invoiceisland',
      'planpigeon',
    ],
  },
  {
    slug: 'design-tools-that-make-it-look-easy',
    title: 'Design tools that make it look easy',
    description:
      'A studio shelf of palettes, type, icons and mockups for founders who design their own product and want it to look considered.',
    curatorId: 'f_zoe',
    accent: 'yellow',
    productSlugs: [
      'formfoundry',
      'swatchshelf',
      'typetonic',
      'iconhive',
      'mockmint',
      'brandbasket',
      'stickerstack',
      'foliofox',
    ],
  },
  {
    slug: 'ship-better-code-sleep-more',
    title: 'Ship better code, sleep more',
    description:
      'Practical developer tools for previews, logs, queues and deploys. Everything here removes a small daily annoyance so you can get back to building.',
    curatorId: 'f_ethan',
    accent: 'lime',
    productSlugs: [
      'patchpine',
      'loglighter',
      'envnest',
      'tinyqueue',
      'stacksnap',
      'shipcheck',
      'sqlsip',
      'featurefence',
    ],
  },
  {
    slug: 'calm-productivity-for-busy-brains',
    title: 'Calm productivity for busy brains',
    description:
      'Less nudging, fewer streaks, more finished work. These tools help you plan a realistic week, write without distractions and protect your attention.',
    curatorId: 'f_maya',
    accent: 'orange',
    productSlugs: [
      'planpigeon',
      'notebird',
      'focusfable',
      'draftdock',
      'triagetide',
      'laterlist',
      'sundayreset',
      'meetmender',
    ],
  },
  {
    slug: 'ai-that-earns-its-keep',
    title: 'AI that earns its keep',
    description:
      'No chatbots for the sake of it. These products use AI to finish a real job: summarise a call, explain an error, answer from your research or clean up a photo.',
    curatorId: 'f_jae',
    accent: 'cobalt',
    productSlugs: [
      'quillwise',
      'minimind-studio',
      'citely',
      'kodekite',
      'verbaflow',
      'chartmind',
      'siftbrain',
      'echoscript',
    ],
  },
  {
    slug: 'launch-listen-grow',
    title: 'Launch, listen, grow',
    description:
      'A community-led toolkit for finding your first users, learning from their replies and keeping the conversation going after launch day.',
    curatorId: 'f_ruth',
    accent: 'yellow',
    productSlugs: [
      'launchlemon',
      'hookharbor',
      'rankrobin',
      'reviewripple',
      'waitlistwren',
      'forumfolk',
      'coffeecircle',
      'membermeadow',
    ],
  },
];

export const notifications: NotificationItem[] = [
  {
    id: 'n1',
    type: 'comment',
    title: 'Maya Okafor replied to your comment on Quillwise',
    body: '“Totally agree about the weekly summary. We are testing a calendar view next — would that help your workflow?”',
    hoursAgo: 0.3,
    read: false,
    link: '/products/quillwise',
    linkLabel: 'View Quillwise',
  },
  {
    id: 'n2',
    type: 'upvote',
    title: 'DraftDock moved up 2 spots this week',
    body: 'Your upvote helped DraftDock climb the Productivity chart. It is now in the top 10 for the category.',
    hoursAgo: 2,
    read: false,
    link: '/products/draftdock',
    linkLabel: 'View DraftDock',
  },
  {
    id: 'n3',
    type: 'milestone',
    title: 'DraftDock crossed 450 upvotes',
    body: 'Your launch is picking up speed. A short update in the comments is a nice way to thank early supporters.',
    hoursAgo: 24,
    read: false,
    link: '/products/draftdock',
    linkLabel: 'View DraftDock',
  },
  {
    id: 'n4',
    type: 'follow',
    title: 'Ethan Cole started following you',
    body: 'Ethan builds Patchpine and ShipCheck. Take a look at his profile and say hello.',
    hoursAgo: 49,
    read: true,
    link: '/founders/ethan-cole',
    linkLabel: 'View Ethan’s profile',
  },
  {
    id: 'n5',
    type: 'comment',
    title: 'Lena Fischer left feedback on FocusFable',
    body: '“The story timer idea is lovely. A shorter 15-minute chapter would really help on busy days.”',
    hoursAgo: 73,
    read: false,
    link: '/products/focusfable',
    linkLabel: 'View FocusFable',
  },
  {
    id: 'n6',
    type: 'system',
    title: 'Your weekly founder digest is ready',
    body: '3 new comments, 41 new upvotes and one small tip to help your launches get discovered.',
    hoursAgo: 96,
    read: true,
    link: '/community',
    linkLabel: 'Visit the community',
  },
  {
    id: 'n7',
    type: 'milestone',
    title: 'FocusFable reached 350 upvotes',
    body: 'The community is enjoying your calmer take on the pomodoro timer. Keep the updates coming.',
    hoursAgo: 122,
    read: true,
    link: '/products/focusfable',
    linkLabel: 'View FocusFable',
  },
];

export const communityGuidelines = [
  'Give feedback on the work, not the person behind it.',
  'Say what you tried and what you expected to happen.',
  'Share launches honestly, including what is still rough.',
];

export const heroValueProps = [
  {
    title: 'Launch',
    description: 'Showcase your product',
    glyph: 'Rocket',
    tone: 0,
  },
  {
    title: 'Connect',
    description: 'Meet founders & users',
    glyph: 'Users',
    tone: 0,
  },
  {
    title: 'Get Feedback',
    description: 'Learn from the community',
    glyph: 'MessageSquareText',
    tone: 0,
  },
  {
    title: 'Grow',
    description: 'Track your progress',
    glyph: 'TrendingUp',
    tone: 0,
  },
];
