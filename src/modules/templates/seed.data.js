// 24 advanced templates (7 categories). Schema: utils/documentSchema.js
const section = (id, type, data, visible = true) => ({ id, type, visible, data });

let order = 0;

function make({
  cat,
  prefix,
  n,
  name,
  premium = false,
  featured = false,
  description,
  extra = [],
  theme,
  hero,
  message,
  signoff = 'With love',
  galleryTitle,
  countdownTitle,
  videoTitle = 'Watch our story',
  footer,
}) {
  const templateId = `${prefix}_00${n}`;
  const sections = [
    section(`hero_00${n}`, 'HERO', {
      title: hero[0],
      subtitle: hero[1],
      image: '',
      video: '',
    }),
    section(`message_00${n}`, 'MESSAGE', {
      title: message[0],
      description: message[1],
      sender: signoff,
    }),
    section(`gallery_00${n}`, 'GALLERY', {
      title: galleryTitle,
      media: [],
    }),
    section(`countdown_00${n}`, 'COUNTDOWN', {
      title: countdownTitle,
      date: '',
      location: '',
    }),
    section(
      `video_00${n}`,
      'VIDEO',
      { title: videoTitle, videos: [] },
      false,
    ),
    section(`music_00${n}`, 'MUSIC', { title: 'Play our song' }, false),
    section(`footer_00${n}`, 'FOOTER', { text: footer }),
  ];

  return {
    templateId,
    name,
    category: cat,
    description,
    isPremium: premium,
    featured,
    version: 2,
    order: ++order,
    features: [
      'Cinematic hero (photo or video)',
      'Personal message card',
      'Mixed photo & video gallery',
      'Live event countdown',
      'Background music',
      ...extra,
    ],
    defaultDocument: {
      schemaVersion: 1,
      templateId,
      type: cat,
      version: 1,
      sections,
      theme: {
        buttonStyle: 'rounded',
        backgroundImage: '',
        textColor: '#252238',
        ...theme,
      },
      music: {
        enabled: false,
        trackId: '',
        title: '',
        url: '',
        volume: 0.5,
      },
      meta: {
        recipientName: '',
        senderName: '',
        eventDate: '',
        eventLocation: '',
      },
    },
  };
}

const birthday = (o) =>
  make({
    cat: 'BIRTHDAY',
    prefix: 'birthday',
    galleryTitle: 'Favourite Moments',
    countdownTitle: 'Party countdown',
    videoTitle: 'Birthday reel',
    ...o,
  });

const wedding = (o) =>
  make({
    cat: 'WEDDING',
    prefix: 'wedding',
    galleryTitle: 'Our Story',
    countdownTitle: 'Until we say I do',
    videoTitle: 'Our engagement film',
    signoff: 'With all our love',
    ...o,
  });

const anniversary = (o) =>
  make({
    cat: 'ANNIVERSARY',
    prefix: 'anniversary',
    galleryTitle: 'Years in frames',
    countdownTitle: 'Until our celebration',
    videoTitle: 'Our journey',
    ...o,
  });

const valentine = (o) =>
  make({
    cat: 'VALENTINE',
    prefix: 'valentine',
    galleryTitle: 'Us',
    countdownTitle: "Until Valentine's Day",
    videoTitle: 'A note for you',
    signoff: 'Yours always',
    ...o,
  });

const graduation = (o) =>
  make({
    cat: 'GRADUATION',
    prefix: 'graduation',
    galleryTitle: 'The journey',
    countdownTitle: 'Until graduation day',
    videoTitle: 'Cap & gown moments',
    signoff: 'So proud of you',
    ...o,
  });

const babyShower = (o) =>
  make({
    cat: 'BABY_SHOWER',
    prefix: 'baby_shower',
    galleryTitle: 'Sweet beginnings',
    countdownTitle: 'Until the big day',
    videoTitle: 'A little film',
    signoff: 'Hope to see you there',
    ...o,
  });

const general = (o) =>
  make({
    cat: 'GENERAL',
    prefix: 'general',
    galleryTitle: 'Highlights',
    countdownTitle: 'Counting down',
    videoTitle: 'Watch',
    signoff: 'See you soon',
    ...o,
  });

export const templates = [
  // ─── BIRTHDAY ───────────────────────────────────────────────
  birthday({
    n: 1,
    name: 'Confetti Pop',
    featured: true,
    extra: ['Playful pink palette', 'Pop entrance animation'],
    description:
      'Bright, joyful, and full of energy — feels like the party starts the moment the page opens.',
    theme: {
      primaryColor: '#E84A7F',
      backgroundColor: '#FFF5F8',
      fontFamily: 'Playfair Display',
    },
    hero: ['Happy Birthday!', 'A celebration made just for you'],
    message: [
      'A Note for You',
      'Wishing you a year filled with laughter, cake, and everything that makes you smile. Today is all about you.',
    ],
    footer: 'Let’s make this day unforgettable',
  }),
  birthday({
    n: 2,
    name: 'Rose Garden',
    featured: true,
    extra: ['Romantic serif type', 'Soft blush tones'],
    description:
      'Elegant and heartfelt — perfect for parents, partners, and anyone you want to honour beautifully.',
    theme: {
      primaryColor: '#A63D5C',
      backgroundColor: '#FDF0F3',
      fontFamily: 'Lora',
    },
    hero: ['Happy Birthday, with love', 'Celebrating the heart of our story'],
    message: [
      'From Our Hearts',
      'Thank you for every kindness, every laugh, and every quiet moment. May this year bloom with joy.',
    ],
    footer: 'With endless gratitude',
  }),
  birthday({
    n: 3,
    name: 'Midnight Party',
    extra: ['Dark neon theme', 'Night-out energy'],
    description:
      'Bold and modern for late-night celebrations, clubs, and friends who love the dark side of fun.',
    theme: {
      primaryColor: '#8B7CFF',
      backgroundColor: '#16131F',
      textColor: '#F4F1FF',
      fontFamily: 'Plus Jakarta Sans',
    },
    hero: ["It's Party Time", 'Another trip around the sun'],
    message: [
      'Get Ready',
      'Good music, great friends, and a night we will not forget. Dress up and show up.',
    ],
    footer: 'See you on the dance floor',
  }),
  birthday({
    n: 4,
    name: 'Golden Hour',
    premium: true,
    featured: true,
    extra: ['Script headings', 'Warm gold luxury'],
    description:
      'Premium gold and handwriting-style type for milestone birthdays that deserve a keepsake feel.',
    theme: {
      primaryColor: '#C8963E',
      backgroundColor: '#FFF9EF',
      fontFamily: 'Dancing Script',
    },
    hero: ['Cheers to You', 'Here’s to another golden year'],
    message: [
      'A Toast',
      'May your days be filled with light, laughter, and little miracles. You deserve every bit of this celebration.',
    ],
    footer: 'Celebrate every moment',
  }),
  birthday({
    n: 5,
    name: 'Sweet Pastel',
    premium: true,
    extra: ['Kid-friendly pastels', 'Soft aqua palette'],
    description:
      'Gentle pastels for children’s parties, first birthdays, and family-friendly celebrations.',
    theme: {
      primaryColor: '#4FA8A8',
      backgroundColor: '#EFFAFA',
      fontFamily: 'Inter',
    },
    hero: ['Happy Birthday, Little Star', 'Cake, games, and giggles ahead'],
    message: [
      'You’re Invited',
      'Come play, eat cake, and help us celebrate a very special day filled with smiles.',
    ],
    footer: 'Hope to see you there!',
  }),
  birthday({
    n: 6,
    name: 'Modern Minimal',
    premium: true,
    extra: ['Minimal layout', 'Sharp square buttons'],
    description:
      'Clean and confident. Lets your photos and words speak without visual noise.',
    theme: {
      primaryColor: '#1F1C2E',
      backgroundColor: '#F7F6F9',
      fontFamily: 'Inter',
      buttonStyle: 'square',
    },
    hero: ['Happy Birthday', 'Another year, still thriving'],
    message: [
      'A Few Words',
      'You make every room better. Here’s to your next chapter — bold, bright, and entirely yours.',
    ],
    footer: 'Cheers to you',
  }),

  // ─── WEDDING ────────────────────────────────────────────────
  wedding({
    n: 1,
    name: 'Eternal Vows',
    featured: true,
    extra: ['Classic gold palette', 'Timeless serif'],
    description:
      'Timeless invitation energy — the page guests will open again when they save the date.',
    theme: {
      primaryColor: '#B08D57',
      backgroundColor: '#FFFBF5',
      fontFamily: 'Playfair Display',
    },
    hero: ['Together with their families', 'Invite you to celebrate their wedding'],
    message: [
      'Join Us',
      'We would be honoured to have you with us as we begin our forever — ceremony, dinner, and dancing.',
    ],
    footer: 'We cannot wait to celebrate with you',
  }),
  wedding({
    n: 2,
    name: 'Blush Garden',
    premium: true,
    extra: ['Romantic blush tones', 'Garden-party feel'],
    description:
      'Soft blush and florals in spirit — ideal for outdoor, garden, and romantic ceremonies.',
    theme: {
      primaryColor: '#D4899E',
      backgroundColor: '#FFF4F7',
      fontFamily: 'Lora',
    },
    hero: ['We are getting married', 'A day of love, laughter, and flowers'],
    message: [
      'Save the Date',
      'Please join us for an afternoon of vows, champagne, and the people we love most.',
    ],
    footer: 'Reception to follow',
  }),
  wedding({
    n: 3,
    name: 'Modern Ceremony',
    premium: true,
    extra: ['Contemporary layout', 'Slate & stone palette'],
    description:
      'Crisp and contemporary for modern couples who want clarity, photos, and a calm design.',
    theme: {
      primaryColor: '#2F4858',
      backgroundColor: '#F5F8F9',
      fontFamily: 'Inter',
      buttonStyle: 'square',
    },
    hero: ['We are tying the knot', 'Ceremony · Dinner · Dancing'],
    message: [
      'The Details',
      'Everything you need is here — timing, place, and how to celebrate with us.',
    ],
    footer: 'With love',
  }),

  // ─── ANNIVERSARY ────────────────────────────────────────────
  anniversary({
    n: 1,
    name: 'Years Together',
    featured: true,
    extra: ['Warm rose palette', 'Editorial serif'],
    description:
      'A heartfelt page for the years you’ve shared — intimate, warm, and photo-ready.',
    theme: {
      primaryColor: '#C04558',
      backgroundColor: '#FFF3F4',
      fontFamily: 'Playfair Display',
    },
    hero: ['Happy Anniversary', 'Another year of choosing each other'],
    message: [
      'To My Love',
      'Every day with you is still my favourite. Thank you for being my home.',
    ],
    footer: 'Forever yours',
  }),
  anniversary({
    n: 2,
    name: 'Golden Years',
    premium: true,
    extra: ['Milestone gold', 'Script romance'],
    description:
      'Gold accents and script type for 10th, 25th, and other milestone anniversaries.',
    theme: {
      primaryColor: '#C8963E',
      backgroundColor: '#FFF8EC',
      fontFamily: 'Dancing Script',
    },
    hero: ['A milestone of love', 'Celebrating the years that shaped us'],
    message: [
      'Our Story',
      'Countless memories, quiet mornings, and a future that still feels bright. Here’s to many more.',
    ],
    footer: 'Here’s to us',
  }),
  anniversary({
    n: 3,
    name: 'Our Journey',
    premium: true,
    extra: ['Violet modern palette', 'Gallery-first layout'],
    description:
      'Modern and photo-forward — tell your story year by year with a clean violet theme.',
    theme: {
      primaryColor: '#6B5CE7',
      backgroundColor: '#F6F4FF',
      fontFamily: 'Plus Jakarta Sans',
    },
    hero: ['Still counting the years', 'And still falling for you'],
    message: [
      'Looking Back',
      'From our first date to today, every step has been better with you beside me.',
    ],
    footer: 'Love always',
  }),

  // ─── VALENTINE ──────────────────────────────────────────────
  valentine({
    n: 1,
    name: 'Be Mine',
    featured: true,
    extra: ['Script romance', 'Classic red & pink'],
    description:
      'Sweet and direct — the digital equivalent of a handwritten “be my valentine.”',
    theme: {
      primaryColor: '#E23B45',
      backgroundColor: '#FFF0F1',
      fontFamily: 'Dancing Script',
    },
    hero: ['Be My Valentine', 'You are my favourite person'],
    message: [
      'Just So You Know',
      'You make ordinary days feel special. I’m so lucky to have you.',
    ],
    footer: "Happy Valentine's Day",
  }),
  valentine({
    n: 2,
    name: 'Secret Admirer',
    premium: true,
    extra: ['Plum mystery palette', 'Soft surprise mood'],
    description:
      'Mysterious and charming — perfect for a reveal, a crush, or a surprise confession.',
    theme: {
      primaryColor: '#8A3A6C',
      backgroundColor: '#FDF2F8',
      fontFamily: 'Lora',
    },
    hero: ['Someone is thinking of you', 'Open for a little surprise'],
    message: [
      'A Quiet Note',
      'I’ve been wanting to tell you how wonderful you are. This page is my way of saying it.',
    ],
    footer: 'Guess who?',
  }),
  valentine({
    n: 3,
    name: 'Love Letter',
    premium: true,
    extra: ['Editorial black & blush', 'Letter-style message'],
    description:
      'An elegant digital love letter with space for your favourite photos and a lasting message.',
    theme: {
      primaryColor: '#2A2438',
      backgroundColor: '#FFF7FA',
      fontFamily: 'Playfair Display',
    },
    hero: ['My Dearest', 'A letter from the heart'],
    message: [
      'Dear You',
      'If I could tell you one thing, it would be this: thank you for loving me the way you do.',
    ],
    footer: 'Always and forever',
  }),

  // ─── GRADUATION ─────────────────────────────────────────────
  graduation({
    n: 1,
    name: 'Cap and Gown',
    featured: true,
    extra: ['Royal blue pride', 'Clean modern type'],
    description:
      'Proud and polished — celebrate the graduate and invite everyone to the party.',
    theme: {
      primaryColor: '#2B5FAE',
      backgroundColor: '#F2F6FC',
      fontFamily: 'Plus Jakarta Sans',
    },
    hero: ['Congratulations, Graduate', 'All that hard work paid off'],
    message: [
      'We Are So Proud',
      'Years of effort, late nights, and big dreams — and you did it. Let’s celebrate.',
    ],
    footer: 'The best is yet to come',
  }),
  graduation({
    n: 2,
    name: 'Class of Gold',
    premium: true,
    extra: ['Academic gold', 'Classic serif'],
    description:
      'Classic academic styling with a golden finish for formal graduation parties.',
    theme: {
      primaryColor: '#C8963E',
      backgroundColor: '#FFFBEF',
      fontFamily: 'Playfair Display',
    },
    hero: ['Class of champions', 'Celebrating our graduate'],
    message: [
      'Join the Celebration',
      'Come mark this milestone with family, friends, speeches, and cake.',
    ],
    footer: 'Congratulations!',
  }),
  graduation({
    n: 3,
    name: 'Bright Future',
    premium: true,
    extra: ['Fresh green energy', 'Next-chapter mood'],
    description:
      'Optimistic and fresh — for the start of the next chapter after the diploma.',
    theme: {
      primaryColor: '#159A64',
      backgroundColor: '#EFFAF4',
      fontFamily: 'Inter',
    },
    hero: ['On to the next chapter', 'Graduation party'],
    message: [
      'You Did It',
      'Help us celebrate everything this graduate has achieved — and everything still ahead.',
    ],
    footer: 'Cheers to the future',
  }),

  // ─── BABY SHOWER ────────────────────────────────────────────
  babyShower({
    n: 1,
    name: 'Little Star',
    featured: true,
    extra: ['Soft sky blue', 'Gentle modern type'],
    description:
      'Gentle and welcoming — invite everyone to celebrate the little one on the way.',
    theme: {
      primaryColor: '#6BA3D6',
      backgroundColor: '#F2F8FD',
      fontFamily: 'Inter',
    },
    hero: ['A little star is coming', 'You’re invited to our baby shower'],
    message: [
      'Join Us',
      'Come shower the parents-to-be with love, games, and sweet treats.',
    ],
    footer: 'Cannot wait to see you',
  }),
  babyShower({
    n: 2,
    name: 'Sweet Peach',
    premium: true,
    extra: ['Warm peach palette', 'Gender-neutral warmth'],
    description:
      'Warm peach tones that work for any baby announcement or shower theme.',
    theme: {
      primaryColor: '#E8956C',
      backgroundColor: '#FFF5EF',
      fontFamily: 'Lora',
    },
    hero: ['Oh baby!', 'Celebrating a new chapter'],
    message: [
      'Baby Shower',
      'Afternoon tea, sweet treats, and good company for the parents-to-be.',
    ],
    footer: 'With so much joy',
  }),
  babyShower({
    n: 3,
    name: 'Tiny Footprints',
    premium: true,
    extra: ['Sage calm palette', 'Script headings'],
    description:
      'Calm sage and soft script — peaceful, poetic, and perfect for a quiet celebration.',
    theme: {
      primaryColor: '#7BB18E',
      backgroundColor: '#F3FAF5',
      fontFamily: 'Dancing Script',
    },
    hero: ['Tiny footprints', 'Coming soon'],
    message: [
      'You Are Invited',
      'Help us celebrate the newest member of our family with love and laughter.',
    ],
    footer: 'With love',
  }),

  // ─── GENERAL ────────────────────────────────────────────────
  general({
    n: 1,
    name: 'Party Invite',
    featured: true,
    extra: ['Versatile violet', 'Works for any event'],
    description:
      'Flexible and friendly — dinners, reunions, surprise parties, and everything in between.',
    theme: {
      primaryColor: '#6B5CE7',
      backgroundColor: '#F7F6FC',
      fontFamily: 'Plus Jakarta Sans',
    },
    hero: ["You're invited", 'Join us for a celebration'],
    message: [
      'The Plan',
      'Good food, good people, and a good time. Add your details and make it yours.',
    ],
    footer: 'RSVP soon',
  }),
  general({
    n: 2,
    name: 'Housewarming',
    premium: true,
    extra: ['Warm orange welcome', 'Home & hosting mood'],
    description:
      'Warm and open — perfect for new homes, open houses, and first nights in a new place.',
    theme: {
      primaryColor: '#D97B2B',
      backgroundColor: '#FFF7F0',
      fontFamily: 'Lora',
    },
    hero: ['We moved!', 'Come see our new place'],
    message: [
      'Housewarming',
      'Drop by for snacks, tours, and the first memories in our new home.',
    ],
    footer: 'Door is open',
  }),
  general({
    n: 3,
    name: 'Get Together',
    premium: true,
    extra: ['Fresh green social', 'Casual reunion feel'],
    description:
      'Relaxed and bright for reunions, dinners, and “it’s been too long” nights.',
    theme: {
      primaryColor: '#159A64',
      backgroundColor: '#F0FAF5',
      fontFamily: 'Inter',
    },
    hero: ["Let's get together", 'Reunion night'],
    message: [
      'Save the Evening',
      'It has been too long. Come catch up over food, stories, and laughter.',
    ],
    footer: 'Bring a friend',
  }),
];