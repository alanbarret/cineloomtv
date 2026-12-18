/**
 * CineloomTV Catalog Data
 * All titles use 100% legal, open-licensed (Blender Foundation Creative Commons)
 * or public-domain / open test streams with zero ads.
 */

function makePosterSvg(title, subtitle, c1, c2, accent) {
  const safeTitle = title.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const safeSub = subtitle.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 600">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${c1}"/>
          <stop offset="100%" stop-color="${c2}"/>
        </linearGradient>
        <radialGradient id="glow" cx="75%" cy="22%" r="60%">
          <stop offset="0%" stop-color="${accent}" stop-opacity="0.38"/>
          <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="fade" x1="0" y1="0.45" x2="0" y2="1">
          <stop offset="0%" stop-color="#09090b" stop-opacity="0"/>
          <stop offset="100%" stop-color="#09090b" stop-opacity="0.92"/>
        </linearGradient>
      </defs>
      <rect width="400" height="600" fill="url(#bg)"/>
      <rect width="400" height="600" fill="url(#glow)"/>
      <circle cx="310" cy="120" r="120" fill="${accent}" fill-opacity="0.12"/>
      <circle cx="80" cy="430" r="160" fill="${accent}" fill-opacity="0.08"/>
      <rect width="400" height="600" fill="url(#fade)"/>
      <rect x="28" y="34" width="38" height="4" rx="2" fill="${accent}"/>
      <text x="28" y="510" fill="#f4f4f5" font-family="Inter,system-ui,sans-serif" font-size="32" font-weight="800" letter-spacing="-0.8">${safeTitle}</text>
      <text x="28" y="544" fill="#a1a1aa" font-family="Inter,system-ui,sans-serif" font-size="15" font-weight="500">${safeSub}</text>
    </svg>
  `.trim();
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function makeBackdropSvg(title, c1, c2, accent) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${c1}"/>
          <stop offset="100%" stop-color="${c2}"/>
        </linearGradient>
        <radialGradient id="spot" cx="72%" cy="35%" r="55%">
          <stop offset="0%" stop-color="${accent}" stop-opacity="0.42"/>
          <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="1280" height="720" fill="url(#bg)"/>
      <rect width="1280" height="720" fill="url(#spot)"/>
      <circle cx="920" cy="250" r="260" fill="${accent}" fill-opacity="0.11"/>
      <circle cx="1050" cy="500" r="190" fill="#ffffff" fill-opacity="0.04"/>
    </svg>
  `.trim();
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

window.CINELOOMTV_CATALOG = [
  {
    id: 'tears-of-steel',
    title: 'Tears of Steel',
    type: 'movie',
    featured: true,
    trending: true,
    year: 2012,
    rating: 8.4,
    duration: '12m',
    director: 'Ian Hubert',
    genres: ['Sci-Fi', 'Action', 'Cyberpunk'],
    license: 'CC BY 3.0 (Blender Foundation)',
    overview:
      'In a futuristic Amsterdam, a group of warriors and scientists gather at the Oude Kerk to stage a desperate technological experiment and prevent destructive robots from wiping out humanity.',
    poster: makePosterSvg('Tears of Steel', 'SCI-FI · 2012', '#171923', '#09090b', '#e50914'),
    backdrop: makeBackdropSvg('Tears of Steel', '#1e1b24', '#09090b', '#e50914'),
    sources: [
      {
        label: 'Server 1 (HLS Adaptive)',
        type: 'hls',
        url: 'https://demo.unified-streaming.com/k8s/features/stable/video/tears-of-steel/tears-of-steel.ism/.m3u8'
      },
      {
        label: 'Server 2 (Direct MP4 HD)',
        type: 'mp4',
        url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4'
      }
    ]
  },
  {
    id: 'sintel',
    title: 'Sintel',
    type: 'animation',
    featured: true,
    trending: true,
    year: 2010,
    rating: 8.7,
    duration: '15m',
    director: 'Colin Levy',
    genres: ['Fantasy', 'Adventure', 'Animation'],
    license: 'CC BY 3.0 (Blender Foundation)',
    overview:
      'A lonely young woman named Sintel searches across treacherous mountains and ancient ruins for Scales, a baby dragon she once rescued and befriended.',
    poster: makePosterSvg('Sintel', 'FANTASY · 2010', '#231614', '#0c0a09', '#f59e0b'),
    backdrop: makeBackdropSvg('Sintel', '#2a1814', '#09090b', '#f59e0b'),
    sources: [
      {
        label: 'Server 1 (Direct MP4 HD)',
        type: 'mp4',
        url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4'
      },
      {
        label: 'Server 2 (HLS Mirror)',
        type: 'hls',
        url: 'https://bitdash-a.akamaihd.net/content/sintel/hls/playlist.m3u8'
      }
    ]
  },
  {
    id: 'big-buck-bunny',
    title: 'Big Buck Bunny',
    type: 'animation',
    featured: true,
    trending: true,
    year: 2008,
    rating: 8.1,
    duration: '10m',
    director: 'Sacha Goedegebure',
    genres: ['Comedy', 'Animation', 'Family'],
    license: 'CC BY 3.0 (Blender Foundation)',
    overview:
      'A giant, gentle rabbit wakes up to a peaceful forest morning—until three mischievous rodents push his patience too far, sparking an unforgettable woodland showdown.',
    poster: makePosterSvg('Big Buck Bunny', 'ANIMATION · 2008', '#11221b', '#09090b', '#10b981'),
    backdrop: makeBackdropSvg('Big Buck Bunny', '#12261e', '#09090b', '#10b981'),
    sources: [
      {
        label: 'Server 1 (HLS Adaptive)',
        type: 'hls',
        url: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8'
      },
      {
        label: 'Server 2 (Direct MP4 HD)',
        type: 'mp4',
        url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
      }
    ]
  },
  {
    id: 'elephants-dream',
    title: 'Elephants Dream',
    type: 'animation',
    featured: false,
    trending: true,
    year: 2006,
    rating: 7.8,
    duration: '11m',
    director: 'Bassam Kurdali',
    genres: ['Sci-Fi', 'Surreal', 'Animation'],
    license: 'CC BY 2.5 (Orange Open Movie)',
    overview:
      'Two travelers, Proog and Emo, navigate the surreal, shifting interior of an infinite mechanical world where reality bends to their perception.',
    poster: makePosterSvg('Elephants Dream', 'SURREAL · 2006', '#1c1917', '#09090b', '#ea580c'),
    backdrop: makeBackdropSvg('Elephants Dream', '#231e1b', '#09090b', '#ea580c'),
    sources: [
      {
        label: 'Server 1 (Direct MP4 HD)',
        type: 'mp4',
        url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4'
      }
    ]
  },
  {
    id: 'open-cinema-anthology',
    title: 'Open Cinema Anthology',
    type: 'series',
    featured: false,
    trending: true,
    year: 2024,
    rating: 8.6,
    duration: '3 Episodes',
    director: 'Various Filmmakers',
    genres: ['Documentary', 'Tech', 'Action'],
    license: 'Open Sample Series (CC / Public)',
    overview:
      'An episodic showcase demonstrating multi-season and episode switching, resume tracking, and seamless ad-free HLS/MP4 playback.',
    poster: makePosterSvg('Open Anthology', 'SERIES · S1', '#141b24', '#09090b', '#38bdf8'),
    backdrop: makeBackdropSvg('Open Anthology', '#16202c', '#09090b', '#38bdf8'),
    seasons: [
      {
        seasonNumber: 1,
        episodes: [
          {
            number: 1,
            title: 'Bigger Blazes',
            duration: '1m',
            overview: 'High-contrast fiery visuals designed to test adaptive bitrate transitions and shadow detail.',
            sources: [
              {
                label: 'Server 1 (Direct MP4)',
                type: 'mp4',
                url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4'
              }
            ]
          },
          {
            number: 2,
            title: 'Bigger Escapes',
            duration: '1m',
            overview: 'Fast-paced action cuts testing smooth seeking and instant episode switching.',
            sources: [
              {
                label: 'Server 1 (Direct MP4)',
                type: 'mp4',
                url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4'
              }
            ]
          },
          {
            number: 3,
            title: 'Bigger Joyrides',
            duration: '1m',
            overview: 'High-motion cinematography showcasing clean zero-ad playback controls.',
            sources: [
              {
                label: 'Server 1 (Direct MP4)',
                type: 'mp4',
                url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4'
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'subaru-outback',
    title: 'On Street & Dirt',
    type: 'movie',
    featured: false,
    trending: false,
    year: 2019,
    rating: 7.5,
    duration: '10m',
    director: 'Garage419',
    genres: ['Documentary', 'Action'],
    license: 'Public Sample Video',
    overview:
      'A high-energy automotive documentary putting all-wheel-drive engineering through mountain passes, gravel switchbacks, and coastal highways.',
    poster: makePosterSvg('Street & Dirt', 'DOCUMENTARY · 2019', '#1c2026', '#09090b', '#fbbf24'),
    backdrop: makeBackdropSvg('Street & Dirt', '#1c2026', '#09090b', '#fbbf24'),
    sources: [
      {
        label: 'Server 1 (Direct MP4)',
        type: 'mp4',
        url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4'
      }
    ]
  },
  {
    id: 'volkswagen-gti',
    title: 'GTI Track Review',
    type: 'movie',
    featured: false,
    trending: false,
    year: 2020,
    rating: 7.6,
    duration: '10m',
    director: 'Garage419',
    genres: ['Documentary', 'Sports'],
    license: 'Public Sample Video',
    overview:
      'A deep dive into hot-hatch performance, track handling, and precision cornering filmed in crisp HD.',
    poster: makePosterSvg('GTI Track', 'SPORTS · 2020', '#261414', '#09090b', '#ef4444'),
    backdrop: makeBackdropSvg('GTI Track', '#261414', '#09090b', '#ef4444'),
    sources: [
      {
        label: 'Server 1 (Direct MP4)',
        type: 'mp4',
        url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/VolkswagenGTIReview.mp4'
      }
    ]
  },
  {
    id: 'bullrun-rally',
    title: 'We Are Going On Bullrun',
    type: 'movie',
    featured: false,
    trending: false,
    year: 2018,
    rating: 7.9,
    duration: '1m',
    director: 'Garage419',
    genres: ['Action', 'Adventure'],
    license: 'Public Sample Video',
    overview:
      'A cross-country rally sprint featuring exotic sports cars, open desert highways, and behind-the-scenes paddock energy.',
    poster: makePosterSvg('Bullrun Rally', 'ADVENTURE · 2018', '#221c14', '#09090b', '#f97316'),
    backdrop: makeBackdropSvg('Bullrun Rally', '#221c14', '#09090b', '#f97316'),
    sources: [
      {
        label: 'Server 1 (Direct MP4)',
        type: 'mp4',
        url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4'
      }
    ]
  },
  {
    id: 'design-series',
    title: 'Motion & Craft',
    type: 'series',
    featured: false,
    trending: false,
    year: 2023,
    rating: 8.2,
    duration: '2 Episodes',
    director: 'Open Media Lab',
    genres: ['Documentary', 'Animation'],
    license: 'Open Sample Series',
    overview:
      'A short-form visual series exploring cinematic lighting, fast cuts, and modern streaming compression pipelines.',
    poster: makePosterSvg('Motion & Craft', 'SERIES · S1', '#122024', '#09090b', '#14b8a6'),
    backdrop: makeBackdropSvg('Motion & Craft', '#122024', '#09090b', '#14b8a6'),
    seasons: [
      {
        seasonNumber: 1,
        episodes: [
          {
            number: 1,
            title: 'Meltdowns',
            duration: '1m',
            overview: 'Exploring vibrant color grading and dynamic lighting scenes.',
            sources: [
              {
                label: 'Server 1 (Direct MP4)',
                type: 'mp4',
                url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4'
              }
            ]
          },
          {
            number: 2,
            title: 'For Bigger Fun',
            duration: '1m',
            overview: 'Smooth 60-second showcase of crisp web playback with zero ad interruptions.',
            sources: [
              {
                label: 'Server 1 (Direct MP4)',
                type: 'mp4',
                url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4'
              }
            ]
          }
        ]
      }
    ]
  }
];
