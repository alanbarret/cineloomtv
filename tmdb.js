/**
 * CineloomTV TMDB API Client (Vanilla JS)
 * Supports both TMDB v3 API Key and v4 Read Access Token (Bearer).
 * Reads key from window.CINELOOMTV_CONFIG.tmdbApiKey (GitHub Variables).
 */
window.CINELOOMTV_TMDB = (() => {
  'use strict';

  const BASE = 'https://api.themoviedb.org/3';
  const IMG_BASE = 'https://image.tmdb.org/t/p';

  const GENRE_MAP = {
    28: 'Action',
    12: 'Adventure',
    16: 'Animation',
    35: 'Comedy',
    80: 'Crime',
    99: 'Documentary',
    18: 'Drama',
    10751: 'Family',
    14: 'Fantasy',
    36: 'History',
    27: 'Horror',
    10402: 'Music',
    9648: 'Mystery',
    10749: 'Romance',
    878: 'Sci-Fi',
    10770: 'TV Movie',
    53: 'Thriller',
    10752: 'War',
    37: 'Western',
    10759: 'Action & Adventure',
    10762: 'Kids',
    10765: 'Sci-Fi & Fantasy',
    10768: 'War & Politics'
  };

  function getApiKey() {
    return (window.CINELOOMTV_CONFIG?.tmdbApiKey || '').trim();
  }

  function isConfigured() {
    return getApiKey().length > 0;
  }

  async function request(path, params = {}) {
    const key = getApiKey();
    if (!key) throw new Error('TMDB API key not configured');

    const isBearer = key.length > 60 || key.startsWith('eyJ');
    const url = new URL(`${BASE}${path}`);
    if (!isBearer) {
      url.searchParams.set('api_key', key);
    }
    url.searchParams.set('language', 'en-US');
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') {
        url.searchParams.set(k, String(v));
      }
    });

    const headers = { Accept: 'application/json' };
    if (isBearer) headers.Authorization = `Bearer ${key}`;

    const res = await fetch(url.toString(), { headers });
    if (!res.ok) throw new Error(`TMDB HTTP ${res.status}`);
    return res.json();
  }

  function fallbackPoster(title, sub) {
    const safeTitle = String(title || '').slice(0, 18).replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const safeSub = String(sub || '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 600"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#18181b"/><stop offset="100%" stop-color="#09090b"/></linearGradient></defs><rect width="400" height="600" fill="url(#bg)"/><rect x="28" y="34" width="38" height="4" rx="2" fill="#e50914"/><text x="28" y="510" fill="#f4f4f5" font-family="Inter,system-ui,sans-serif" font-size="30" font-weight="800">${safeTitle}</text><text x="28" y="544" fill="#a1a1aa" font-family="Inter,system-ui,sans-serif" font-size="15">${safeSub}</text></svg>`;
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
  }

  function fallbackBackdrop() {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1a1a22"/><stop offset="100%" stop-color="#09090b"/></linearGradient></defs><rect width="1280" height="720" fill="url(#bg)"/></svg>`;
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
  }

  function normalizeItem(raw, forcedMediaType) {
    const mediaType =
      forcedMediaType ||
      raw.media_type ||
      (raw.first_air_date || raw.name ? 'tv' : 'movie');

    const title = raw.title || raw.name || 'Untitled';
    const dateStr = raw.release_date || raw.first_air_date || '';
    const year = dateStr ? Number(dateStr.slice(0, 4)) || '' : '';
    const genreIds = Array.isArray(raw.genre_ids)
      ? raw.genre_ids
      : Array.isArray(raw.genres)
      ? raw.genres.map((g) => g.id)
      : [];

    const genres = Array.isArray(raw.genres)
      ? raw.genres.map((g) => g.name)
      : genreIds.map((id) => GENRE_MAP[id]).filter(Boolean);

    const isAnimation = genreIds.includes(16) || genres.includes('Animation');
    const appType = isAnimation ? 'animation' : mediaType === 'tv' ? 'series' : 'movie';

    return {
      id: `tmdb-${mediaType}-${raw.id}`,
      tmdbId: raw.id,
      mediaType,
      type: appType,
      isAnimation,
      isTmdb: true,
      featured: false,
      trending: false,
      title,
      year: year || '—',
      rating: typeof raw.vote_average === 'number' ? raw.vote_average : 0,
      duration: mediaType === 'tv' ? 'Series' : 'HD',
      director: 'Loading…',
      genres: genres.length ? genres.slice(0, 3) : [mediaType === 'tv' ? 'Series' : 'Movie'],
      license: 'Metadata via TMDB',
      overview: raw.overview || 'No synopsis available.',
      poster: raw.poster_path
        ? `${IMG_BASE}/w500${raw.poster_path}`
        : fallbackPoster(title, `${mediaType.toUpperCase()} · ${year || ''}`),
      backdrop: raw.backdrop_path
        ? `${IMG_BASE}/w1280${raw.backdrop_path}`
        : raw.poster_path
        ? `${IMG_BASE}/w1280${raw.poster_path}`
        : fallbackBackdrop(),
      sources: [],
      seasons: mediaType === 'tv' ? [{ seasonNumber: 1, episodes: null }] : undefined
    };
  }

  function dedupeItems(items) {
    const seen = new Set();
    const out = [];
    items.forEach((it) => {
      if (it && !seen.has(it.id)) {
        seen.add(it.id);
        out.push(it);
      }
    });
    return out;
  }

  async function fetchHomeCatalog() {
    const [trendingRes, popMoviesRes, topMoviesRes, popTvRes, topTvRes, animMoviesRes, animTvRes] =
      await Promise.all([
        request('/trending/all/week'),
        request('/movie/popular'),
        request('/movie/top_rated'),
        request('/tv/popular'),
        request('/tv/top_rated'),
        request('/discover/movie', { with_genres: 16, sort_by: 'popularity.desc' }),
        request('/discover/tv', { with_genres: 16, sort_by: 'popularity.desc' })
      ]);

    const trending = (trendingRes.results || [])
      .filter((r) => r.media_type === 'movie' || r.media_type === 'tv')
      .slice(0, 12)
      .map((r, idx) => {
        const item = normalizeItem(r);
        item.trending = true;
        if (idx < 5 && r.backdrop_path) item.featured = true;
        return item;
      });

    const popularMovies = (popMoviesRes.results || []).map((r) => normalizeItem(r, 'movie'));
    const topRatedMovies = (topMoviesRes.results || []).map((r) => normalizeItem(r, 'movie'));
    const popularSeries = (popTvRes.results || []).map((r) => normalizeItem(r, 'tv'));
    const topRatedSeries = (topTvRes.results || []).map((r) => normalizeItem(r, 'tv'));

    const animMovies = (animMoviesRes.results || []).map((r) => {
      const item = normalizeItem(r, 'movie');
      item.type = 'animation';
      item.isAnimation = true;
      return item;
    });
    const animTv = (animTvRes.results || []).map((r) => {
      const item = normalizeItem(r, 'tv');
      item.type = 'animation';
      item.isAnimation = true;
      return item;
    });

    // Interleave animated movies & animated series for variety
    const animated = [];
    const maxAnim = Math.max(animMovies.length, animTv.length);
    for (let i = 0; i < maxAnim; i += 1) {
      if (animMovies[i]) animated.push(animMovies[i]);
      if (animTv[i]) animated.push(animTv[i]);
    }

    return {
      trending,
      popularMovies,
      topRatedMovies,
      popularSeries,
      topRatedSeries,
      animated: dedupeItems(animated)
    };
  }

  async function fetchCategoryPage(category, page = 1) {
    if (category === 'movie') {
      const data = await request('/discover/movie', {
        sort_by: 'popularity.desc',
        page
      });
      return {
        items: (data.results || []).map((r) => normalizeItem(r, 'movie')),
        totalPages: Math.min(data.total_pages || 1, 500)
      };
    }

    if (category === 'series') {
      const data = await request('/discover/tv', {
        sort_by: 'popularity.desc',
        page
      });
      return {
        items: (data.results || []).map((r) => normalizeItem(r, 'tv')),
        totalPages: Math.min(data.total_pages || 1, 500)
      };
    }

    if (category === 'animation') {
      const [mData, tData] = await Promise.all([
        request('/discover/movie', { with_genres: 16, sort_by: 'popularity.desc', page }),
        request('/discover/tv', { with_genres: 16, sort_by: 'popularity.desc', page })
      ]);
      const movies = (mData.results || []).map((r) => {
        const it = normalizeItem(r, 'movie');
        it.type = 'animation';
        it.isAnimation = true;
        return it;
      });
      const shows = (tData.results || []).map((r) => {
        const it = normalizeItem(r, 'tv');
        it.type = 'animation';
        it.isAnimation = true;
        return it;
      });
      const interleaved = [];
      const maxLen = Math.max(movies.length, shows.length);
      for (let i = 0; i < maxLen; i += 1) {
        if (movies[i]) interleaved.push(movies[i]);
        if (shows[i]) interleaved.push(shows[i]);
      }
      return {
        items: dedupeItems(interleaved),
        totalPages: Math.min(Math.max(mData.total_pages || 1, tData.total_pages || 1), 500)
      };
    }

    return { items: [], totalPages: 1 };
  }

  async function searchMulti(query) {
    const data = await request('/search/multi', { query, include_adult: 'false' });
    return (data.results || [])
      .filter((r) => r.media_type === 'movie' || r.media_type === 'tv')
      .map((r) => normalizeItem(r));
  }

  async function fetchDetails(tmdbId, mediaType) {
    const endpoint = mediaType === 'tv' ? `/tv/${tmdbId}` : `/movie/${tmdbId}`;
    const data = await request(endpoint, { append_to_response: 'videos,credits,recommendations' });

    let director = '—';
    if (mediaType === 'tv') {
      const creators = (data.created_by || []).map((c) => c.name);
      director = creators.length ? creators.join(', ') : '—';
    } else {
      const dirs = (data.credits?.crew || [])
        .filter((c) => c.job === 'Director')
        .map((c) => c.name);
      director = dirs.length ? dirs.slice(0, 2).join(', ') : '—';
    }

    const cast = (data.credits?.cast || [])
      .slice(0, 6)
      .map((c) => c.name)
      .filter(Boolean);

    const duration =
      mediaType === 'tv'
        ? `${data.number_of_seasons || 1} Season${(data.number_of_seasons || 1) === 1 ? '' : 's'}`
        : data.runtime
        ? `${Math.floor(data.runtime / 60)}h ${data.runtime % 60}m`
        : 'HD';

    const videos = data.videos?.results || [];
    const trailer =
      videos.find((v) => v.site === 'YouTube' && v.type === 'Trailer' && v.official) ||
      videos.find((v) => v.site === 'YouTube' && v.type === 'Trailer') ||
      videos.find((v) => v.site === 'YouTube');

    const trailerSource = trailer
      ? {
          id: `yt-${trailer.key}`,
          label: 'Trailer',
          type: 'iframe',
          url: `https://www.youtube.com/embed/${trailer.key}?autoplay=1&mute=0&rel=0`
        }
      : null;

    const validSeasons =
      mediaType === 'tv'
        ? (data.seasons || [])
            .filter((s) => s.season_number > 0)
            .map((s) => ({
              seasonNumber: s.season_number,
              episodeCount: s.episode_count || 0,
              episodes: null
            }))
        : undefined;

    const recommendations = (data.recommendations?.results || [])
      .slice(0, 10)
      .map((r) => normalizeItem(r, mediaType));

    return {
      director,
      cast,
      duration,
      genres: (data.genres || []).map((g) => g.name),
      overview: data.overview || 'No synopsis available.',
      trailerSource,
      recommendations,
      seasons:
        validSeasons && validSeasons.length
          ? validSeasons
          : mediaType === 'tv'
          ? [{ seasonNumber: 1, episodes: null }]
          : undefined
    };
  }

  async function fetchSeasonEpisodes(tmdbId, seasonNumber) {
    const data = await request(`/tv/${tmdbId}/season/${seasonNumber}`);
    return (data.episodes || []).map((ep) => ({
      number: ep.episode_number,
      title: ep.name || `Episode ${ep.episode_number}`,
      duration: ep.runtime ? `${ep.runtime}m` : 'HD',
      overview: ep.overview || 'No episode description available.',
      sources: []
    }));
  }

  return {
    getApiKey,
    isConfigured,
    fetchHomeCatalog,
    fetchCategoryPage,
    searchMulti,
    fetchDetails,
    fetchSeasonEpisodes
  };
})();
