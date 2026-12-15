// Six birthday templates sharing one JSON document structure (see utils/documentSchema.js).
const section = (id, type, data, visible = true) => ({ id, type, visible, data });

function birthday({ n, name, description, features, premium, featured, theme, hero, message, footer, gallery = true }) {
  const templateId = `birthday_00${n}`;
  const sections = [
    section(`hero_00${n}`, 'HERO', { title: hero[0], subtitle: hero[1], image: '' }),
    section(`message_00${n}`, 'MESSAGE', { title: message[0], description: message[1], sender: 'With love' }),
    section(`gallery_00${n}`, 'GALLERY', { title: 'Our Favourite Moments', images: [] }, gallery),
    section(`countdown_00${n}`, 'COUNTDOWN', { title: 'Counting down to the party', date: '', location: '' }),
    section(`music_00${n}`, 'MUSIC', { title: 'Play our song' }, false),
    section(`footer_00${n}`, 'FOOTER', { text: footer }),
  ];
  return {
    templateId, name, category: 'BIRTHDAY', description, features, isPremium: premium, featured, version: 1, order: n,
    defaultDocument: {
      schemaVersion: 1, templateId, type: 'BIRTHDAY', version: 1, sections,
      theme: { buttonStyle: 'rounded', backgroundImage: '', textColor: '#252238', ...theme },
      music: { enabled: false, trackId: '', title: '', url: '', volume: 0.5 },
      meta: { recipientName: '', senderName: '', eventDate: '', eventLocation: '' },
    },
  };
}

const common = ['Hero banner', 'Personal message', 'Photo gallery', 'Party countdown'];

export const templates = [
  birthday({ n: 1, name: 'Confetti Pop', premium: false, featured: true,
    description: 'A bright, playful page that feels like a party the moment it opens.',
    features: [...common, 'Pink and violet palette'],
    theme: { primaryColor: '#DB6592', backgroundColor: '#FFF7FA', fontFamily: 'Playfair Display' },
    hero: ['Happy Birthday Sarah!', 'A special day for someone special'],
    message: ['A Message For You', 'Wishing you endless happiness, laughter and cake today and always.'],
    footer: 'Made with love' }),
  birthday({ n: 2, name: 'Rose Garden', premium: false, featured: true,
    description: 'Soft, romantic and elegant. Ideal for a heartfelt tribute.',
    features: [...common, 'Serif typography'],
    theme: { primaryColor: '#B04A6B', backgroundColor: '#FDF1F4', fontFamily: 'Lora' },
    hero: ['Happy Birthday, Mom', 'Celebrating the heart of our family'],
    message: ['From All of Us', 'Thank you for every kindness. May this year bloom with joy.'],
    footer: 'Forever grateful' }),
  birthday({ n: 3, name: 'Midnight Party', premium: false, featured: false,
    description: 'A bold dark theme with vivid accents for a night to remember.',
    features: [...common, 'Dark theme'],
    theme: { primaryColor: '#6C5CE7', backgroundColor: '#1E1B2E', textColor: '#F4F2FF', fontFamily: 'Plus Jakarta Sans' },
    hero: ["It's Party Time!", 'Another trip around the sun'],
    message: ['Get Ready', 'Good music, great friends and a night we will not forget.'],
    footer: "See you there" }),
  birthday({ n: 4, name: 'Golden Hour', premium: true, featured: true,
    description: 'Warm golds and handwriting-style headings for a premium keepsake.',
    features: [...common, 'Script headings', 'Warm gold palette'],
    theme: { primaryColor: '#C8913A', backgroundColor: '#FFF9EE', fontFamily: 'Dancing Script' },
    hero: ['Cheers to You!', 'Here is to another golden year'],
    message: ['A Toast', 'May your year be filled with light, laughter and little miracles.'],
    footer: 'Celebrate every moment' }),
  birthday({ n: 5, name: 'Sweet Pastel', premium: true, featured: false,
    description: 'Gentle pastel colors, perfect for kids and baby-friendly parties.',
    features: [...common, 'Pastel palette'],
    theme: { primaryColor: '#5BA7A7', backgroundColor: '#F1FAF9', fontFamily: 'Inter' },
    hero: ['Happy 5th Birthday Leo!', 'Cake, games and giggles'],
    message: ['Join the Fun', 'Come play, eat cake and celebrate with us.'],
    footer: 'Hope to see you!' }),
  birthday({ n: 6, name: 'Modern Minimal', premium: true, featured: false,
    description: 'Clean and confident. Lets your words and photos do the talking.',
    features: [...common, 'Minimal layout'],
    theme: { primaryColor: '#252238', backgroundColor: '#F8F7FA', fontFamily: 'Inter', buttonStyle: 'square' },
    hero: ['Happy Birthday Alex', 'Thirty and thriving'],
    message: ['A Few Words', 'You make every room better. Here is to you.'],
    footer: 'Cheers' }),
];
