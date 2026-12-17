// 24 templates (7 categories) sharing one JSON document structure (see utils/documentSchema.js).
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
  footer,
}) {
  const templateId = `${prefix}_00${n}`;

  const sections = [
    // Hero now supports both image and video
    section(`hero_00${n}`, 'HERO', {
      title: hero[0],
      subtitle: hero[1],
      image: '',          // primary image
      video: '',          // optional background / hero video
    }),

    section(`message_00${n}`, 'MESSAGE', {
      title: message[0],
      description: message[1],
      sender: signoff,
    }),

    // Gallery now accepts mixed media (images + videos)
    section(`gallery_00${n}`, 'GALLERY', {
      title: galleryTitle,
      media: [], // [{ type: 'image' | 'video', url: '', caption: '', thumbnail?: '' }]
    }),

    section(`countdown_00${n}`, 'COUNTDOWN', {
      title: countdownTitle,
      date: '',
      location: '',
    }),

    // Dedicated video section (hidden by default, like MUSIC)
    section(`video_00${n}`, 'VIDEO', {
      title: 'Watch our video',
      videos: [], // [{ url: '', title: '', thumbnail: '' }]
    }, false),

    section(`music_00${n}`, 'MUSIC', {
      title: 'Play our song',
    }, false),

    section(`footer_00${n}`, 'FOOTER', {
      text: footer,
    }),
  ];

  return {
    templateId,
    name,
    category: cat,
    description,
    isPremium: premium,
    featured,
    version: 1,
    order: ++order,
    features: [
      'Hero banner (image or video)',
      'Personal message',
      'Photo & video gallery',
      'Dedicated video section',
      'Event countdown',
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
    galleryTitle: 'Our Favourite Moments',
    countdownTitle: 'Counting down to the party',
    ...o,
  });

const wedding = (o) =>
  make({
    cat: 'WEDDING',
    prefix: 'wedding',
    galleryTitle: 'Our Story',
    countdownTitle: 'Until we say I do',
    signoff: 'With love',
    ...o,
  });

const anniversary = (o) =>
  make({
    cat: 'ANNIVERSARY',
    prefix: 'anniversary',
    galleryTitle: 'Memories Together',
    countdownTitle: 'Until our big day',
    ...o,
  });

const valentine = (o) =>
  make({
    cat: 'VALENTINE',
    prefix: 'valentine',
    galleryTitle: 'Us',
    countdownTitle: "Until Valentine's Day",
    signoff: 'Yours always',
    ...o,
  });

const graduation = (o) =>
  make({
    cat: 'GRADUATION',
    prefix: 'graduation',
    galleryTitle: 'The Journey',
    countdownTitle: 'Until graduation day',
    signoff: 'So proud of you',
    ...o,
  });

const babyShower = (o) =>
  make({
    cat: 'BABY_SHOWER',
    prefix: 'baby_shower',
    galleryTitle: 'Sweet Moments',
    countdownTitle: 'Until the big day',
    signoff: 'Hope to see you there',
    ...o,
  });

const general = (o) =>
  make({
    cat: 'GENERAL',
    prefix: 'general',
    galleryTitle: 'Photos',
    countdownTitle: 'Counting down',
    signoff: 'See you soon',
    ...o,
  });

export const templates = [
  // ---------------------------------------------------------------- BIRTHDAY
  birthday({
    n: 1,
    name: 'Confetti Pop',
    featured: true,
    extra: ['Pink and violet palette'],
    description: 'A bright, playful page that feels like a party the moment it opens.',
    theme: { primaryColor: '#DB6592', backgroundColor: '#FFF7FA', fontFamily: 'Playfair Display' },
    hero: ['Happy Birthday Sarah!', 'A special day for someone special'],
    message: ['A Message For You', 'Wishing you endless happiness, laughter and cake today and always.'],
    footer: 'Made with love',
  }),
  birthday({
    n: 2,
    name: 'Rose Garden',
    featured: true,
    extra: ['Serif typography'],
    description: 'Soft, romantic and elegant. Ideal for a heartfelt tribute.',
    theme: { primaryColor: '#B04A6B', backgroundColor: '#FDF1F4', fontFamily: 'Lora' },
    hero: ['Happy Birthday, Mom', 'Celebrating the heart of our family'],
    message: ['From All of Us', 'Thank you for every kindness. May this year bloom with joy.'],
    footer: 'Forever grateful',
  }),
  birthday({
    n: 3,
    name: 'Midnight Party',
    extra: ['Dark theme'],
    description: 'A bold dark theme with vivid accents for a night to remember.',
    theme: {
      primaryColor: '#6C5CE7',
      backgroundColor: '#1E1B2E',
      textColor: '#F4F2FF',
      fontFamily: 'Plus Jakarta Sans',
    },
    hero: ["It's Party Time!", 'Another trip around the sun'],
    message: ['Get Ready', 'Good music, great friends and a night we will not forget.'],
    footer: 'See you there',
  }),
  birthday({
    n: 4,
    name: 'Golden Hour',
    premium: true,
    featured: true,
    extra: ['Script headings', 'Warm gold palette'],
    description: 'Warm golds and handwriting-style headings for a premium keepsake.',
    theme: { primaryColor: '#C8913A', backgroundColor: '#FFF9EE', fontFamily: 'Dancing Script' },
    hero: ['Cheers to You!', 'Here is to another golden year'],
    message: ['A Toast', 'May your year be filled with light, laughter and little miracles.'],
    footer: 'Celebrate every moment',
  }),
  birthday({
    n: 5,
    name: 'Sweet Pastel',
    premium: true,
    extra: ['Pastel palette'],
    description: 'Gentle pastel colors, perfect for kids and baby-friendly parties.',
    theme: { primaryColor: '#5BA7A7', backgroundColor: '#F1FAF9', fontFamily: 'Inter' },
    hero: ['Happy 5th Birthday Leo!', 'Cake, games and giggles'],
    message: ['Join the Fun', 'Come play, eat cake and celebrate with us.'],
    footer: 'Hope to see you!',
  }),
  birthday({
    n: 6,
    name: 'Modern Minimal',
    premium: true,
    extra: ['Minimal layout'],
    description: 'Clean and confident. Lets your words and photos do the talking.',
    theme: {
      primaryColor: '#252238',
      backgroundColor: '#F8F7FA',
      fontFamily: 'Inter',
      buttonStyle: 'square',
    },
    hero: ['Happy Birthday Alex', 'Thirty and thriving'],
    message: ['A Few Words', 'You make every room better. Here is to you.'],
    footer: 'Cheers',
  }),

  // ----------------------------------------------------------------- WEDDING
  wedding({
    n: 1,
    name: 'Eternal Vows',
    featured: true,
    extra: ['Classic gold palette'],
    description: 'Timeless and elegant, made for an invitation your guests will keep.',
    theme: { primaryColor: '#B08D57', backgroundColor: '#FFFBF5', fontFamily: 'Playfair Display' },
    hero: ['Sarah & James', 'Together with their families, invite you to celebrate their wedding'],
    message: ['Join Us', 'We would be honoured to have you with us as we begin our forever.'],
    footer: 'We cannot wait to celebrate with you',
  }),
  wedding({
    n: 2,
    name: 'Blush Garden',
    premium: true,
    extra: ['Romantic serif typography'],
    description: 'Soft blush tones and a garden-party feel for a romantic day.',
    theme: { primaryColor: '#D98BA3', backgroundColor: '#FFF5F7', fontFamily: 'Lora' },
    hero: ['Emma & Daniel', 'Are getting married'],
    message: ['Save the Date', 'Please join us for an afternoon of love, laughter and flowers.'],
    footer: 'Reception to follow',
  }),
  wedding({
    n: 3,
    name: 'Modern Ceremony',
    premium: true,
    extra: ['Clean modern layout'],
    description: 'Crisp, minimal and contemporary. Perfect for a modern couple.',
    theme: {
      primaryColor: '#2F4858',
      backgroundColor: '#F6F8F9',
      fontFamily: 'Inter',
      buttonStyle: 'square',
    },
    hero: ['Maya + Noah', 'We are tying the knot'],
    message: ['The Details', 'Ceremony, dinner and dancing. Find everything you need on this page.'],
    footer: 'Love, Maya and Noah',
  }),

  // ------------------------------------------------------------- ANNIVERSARY
  anniversary({
    n: 1,
    name: 'Years Together',
    featured: true,
    extra: ['Warm rose palette'],
    description: 'A heartfelt page to celebrate every year you have shared.',
    theme: { primaryColor: '#C0475A', backgroundColor: '#FFF4F5', fontFamily: 'Playfair Display' },
    hero: ['Happy Anniversary', 'Another year of loving you'],
    message: ['To My Love', 'Every day with you is my favourite. Thank you for being my home.'],
    footer: 'Forever yours',
  }),
  anniversary({
    n: 2,
    name: 'Golden Years',
    premium: true,
    extra: ['Script headings'],
    description: 'Gold accents and handwritten headings for a milestone anniversary.',
    theme: { primaryColor: '#C8913A', backgroundColor: '#FFF9EE', fontFamily: 'Dancing Script' },
    hero: ['25 Years of Love', 'A silver celebration'],
    message: ['Our Story', 'Twenty-five years, countless memories, and the best is still ahead.'],
    footer: 'Here is to many more',
  }),
  anniversary({
    n: 3,
    name: 'Our Journey',
    premium: true,
    extra: ['Violet palette'],
    description: 'A modern, photo-friendly layout that tells your story year by year.',
    theme: { primaryColor: '#6C5CE7', backgroundColor: '#F7F5FF', fontFamily: 'Plus Jakarta Sans' },
    hero: ['Happy 5th Anniversary', 'Five years and still counting'],
    message: ['Looking Back', 'From our first date to today, every step has been better with you.'],
    footer: 'Love always',
  }),

  // ---------------------------------------------------------------- VALENTINE
  valentine({
    n: 1,
    name: 'Be Mine',
    featured: true,
    extra: ['Script headings', 'Red and pink palette'],
    description: 'A sweet, handwritten-style page to ask someone to be yours.',
    theme: { primaryColor: '#E5484D', backgroundColor: '#FFF1F2', fontFamily: 'Dancing Script' },
    hero: ['Be My Valentine', 'You are my favourite person'],
    message: ['Just So You Know', 'You make ordinary days feel special. I am so lucky to have you.'],
    footer: "Happy Valentine's Day",
  }),
  valentine({
    n: 2,
    name: 'Secret Admirer',
    premium: true,
    extra: ['Plum palette'],
    description: 'Mysterious and charming. Perfect for a surprise confession.',
    theme: { primaryColor: '#8E3B6E', backgroundColor: '#FDF2F8', fontFamily: 'Lora' },
    hero: ['Someone Is Thinking of You', 'Open for a little surprise'],
    message: ['A Note', 'I have been wanting to tell you how wonderful you are.'],
    footer: 'Guess who?',
  }),
  valentine({
    n: 3,
    name: 'Love Letter',
    premium: true,
    extra: ['Elegant serif typography'],
    description: 'An elegant digital love letter with room for your favourite photos.',
    theme: { primaryColor: '#252238', backgroundColor: '#FFF7FA', fontFamily: 'Playfair Display' },
    hero: ['My Dearest', 'A letter from my heart'],
    message: ['Dear You', 'If I could tell you one thing it would be this: thank you for loving me.'],
    footer: 'Always and forever',
  }),

  // --------------------------------------------------------------- GRADUATION
  graduation({
    n: 1,
    name: 'Cap and Gown',
    featured: true,
    extra: ['Royal blue palette'],
    description: 'A proud, polished page to celebrate a graduate and invite guests.',
    theme: { primaryColor: '#2F5DA8', backgroundColor: '#F3F7FD', fontFamily: 'Plus Jakarta Sans' },
    hero: ['Congratulations, Graduate!', 'All your hard work paid off'],
    message: ['We Are So Proud', 'Years of effort, late nights and dreams, and you did it.'],
    footer: 'The best is yet to come',
  }),
  graduation({
    n: 2,
    name: 'Class of Gold',
    premium: true,
    extra: ['Gold and serif styling'],
    description: 'Classic academic styling with a golden finish.',
    theme: { primaryColor: '#C8913A', backgroundColor: '#FFFBEF', fontFamily: 'Playfair Display' },
    hero: ['Class of 2027', 'Celebrating our graduates'],
    message: ['Join the Celebration', 'Come celebrate this milestone with family, friends and cake.'],
    footer: 'Congratulations!',
  }),
  graduation({
    n: 3,
    name: 'Bright Future',
    premium: true,
    extra: ['Fresh green palette'],
    description: 'Fresh and optimistic, for the start of the next chapter.',
    theme: { primaryColor: '#16A36A', backgroundColor: '#F1FBF6', fontFamily: 'Inter' },
    hero: ['On to the Next Chapter', 'Graduation party for Priya'],
    message: ['You Did It', 'Come help us celebrate everything Priya has achieved.'],
    footer: 'Cheers to the future',
  }),

  // -------------------------------------------------------------- BABY SHOWER
  babyShower({
    n: 1,
    name: 'Little Star',
    featured: true,
    extra: ['Soft blue palette'],
    description: 'Gentle and sweet, to invite everyone to welcome the new arrival.',
    theme: { primaryColor: '#6FA8DC', backgroundColor: '#F3F9FE', fontFamily: 'Inter' },
    hero: ['Baby Shower for Emma', 'A little one is on the way'],
    message: ['Join Us', 'Please come shower the mom-to-be with love, games and treats.'],
    footer: 'Cannot wait to see you',
  }),
  babyShower({
    n: 2,
    name: 'Sweet Peach',
    premium: true,
    extra: ['Peach palette'],
    description: 'Warm peach tones that suit every baby, announced or surprise.',
    theme: { primaryColor: '#F2A07B', backgroundColor: '#FFF6F0', fontFamily: 'Lora' },
    hero: ['Oh Baby!', 'Celebrating the Parker family'],
    message: ['Baby Shower', 'Afternoon tea, sweet treats and good company for the parents-to-be.'],
    footer: 'With joy',
  }),
  babyShower({
    n: 3,
    name: 'Tiny Footprints',
    premium: true,
    extra: ['Script headings', 'Sage green palette'],
    description: 'A calm sage palette with handwritten headings.',
    theme: { primaryColor: '#8FBF9F', backgroundColor: '#F4FAF6', fontFamily: 'Dancing Script' },
    hero: ['Tiny Footprints', 'Coming this spring'],
    message: ['You Are Invited', 'Help us celebrate the newest member of our family.'],
    footer: 'Love, the Millers',
  }),

  // ----------------------------------------------------------------- GENERAL
  general({
    n: 1,
    name: 'Party Invite',
    featured: true,
    extra: ['Versatile violet palette'],
    description: 'A flexible, friendly invitation for any celebration.',
    theme: { primaryColor: '#6C5CE7', backgroundColor: '#F8F7FA', fontFamily: 'Plus Jakarta Sans' },
    hero: ["You're Invited!", 'Join us for a celebration'],
    message: ['The Plan', 'Good food, good people and a good time. Add the details here.'],
    footer: 'RSVP soon',
  }),
  general({
    n: 2,
    name: 'Housewarming',
    premium: true,
    extra: ['Warm orange palette'],
    description: 'Warm and welcoming, for opening the doors of a new home.',
    theme: { primaryColor: '#D9822B', backgroundColor: '#FFF8F0', fontFamily: 'Lora' },
    hero: ['We Moved!', 'Come see our new place'],
    message: ['Housewarming', 'Drop by for snacks, tours and the first memories in our new home.'],
    footer: 'Door is open',
  }),
  general({
    n: 3,
    name: 'Get Together',
    premium: true,
    extra: ['Fresh green palette'],
    description: 'Relaxed and bright, for reunions, dinners and meet-ups.',
    theme: { primaryColor: '#16A36A', backgroundColor: '#F2FBF7', fontFamily: 'Inter' },
    hero: ["Let's Get Together", 'Reunion night'],
    message: ['Save the Evening', 'It has been too long. Come catch up over food and laughter.'],
    footer: 'Bring a friend',
  }),
];