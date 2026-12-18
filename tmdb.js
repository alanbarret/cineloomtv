/**
 * CineloomTV TMDB API Client (Vanilla JS)
 * Supports both TMDB v3 API Key and v4 Read Access Token (Bearer).
 * Reads key from window.CINELOOMTV_CONFIG.tmdbApiKey (GitHub Variables)
 * or localStorage override (Settings modal).
 */
window.CINELOOMTV_TMDB = (() => {
  'use strict';

  const BASE = 'https://api.themoviedb.org/3';
  const IMG_BASE = 'https://image.tmdb.org/t/p';
  const LOCAL_KEY_STORAGE = 'cineloomtv_tmdb_key_v1';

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
    try {
      const local = (localStorage.getItem(LOCAL_KEY_STORAGE) || '').trim();
      if (local) return local;
    } catch {
      // ignore
    }
    return (window.CINELOOMTV_CONFIG?.tmdbApiKey || '').trim();
  }

  function setLocalApiKey(key) {
    try {
      const clean = (key || '').trim();
      if (clean) localStorage.setItem(LOCAL_KEY_STORAGE, clean);
      else localStorage.removeItem(LOCAL_KEY_STORAGE);
    } catch {
      // ignore
    }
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
    if (typeof window.makePosterSvg === 'function') {
      return window.makePosterSvg(title.slice(0, 18), sub, '#18181b', '#09090b', '#e50914');
    }
    return '';
  }

  function fallbackBackdrop(title) {
    if (typeof window.makeBackdropSvg === 'function') {
      return window.makeBackdropSvg(title, '#18181b', '#09090b', '#e50914');
    }
    return '';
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
        : fallbackBackdrop(title),
      sources: [],
      seasons: mediaType === 'tv' ? [{ seasonNumber: 1, episodes: [] }] : undefined
    };
  }

  async function fetchHomeCatalog() {
    const [trendingRes, popMoviesRes, topMoviesRes, popTvRes, animRes] = await Promise.all([
      request('/trending/all/week'),
      request('/movie/popular'),
      request('/movie/top_rated'),
      request('/tv/popular'),
      request('/discover/movie', { with_genres: 16, sort_by: 'popularity.desc' })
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

    const popularMovies = (popMoviesRes.results || [])
      .slice(0, 16)
      .map((r) => normalizeItem(r, 'movie'));

    const topRatedMovies = (topMoviesRes.results || [])
      .slice(0, 16)
      .map((r) => normalizeItem(r, 'movie'));

    const popularSeries = (popTvRes.results || [])
      .slice(0, 16)
      .map((r) => normalizeItem(r, 'tv'));

    const animated = (animRes.results || [])
      .slice(0, 16)
      .map((r) => {
        const item = normalizeItem(r, 'movie');
        item.type = 'animation';
        return item;
      });

    return {
      trending,
      popularMovies,
      topRatedMovies,
      popularSeries,
      animated
    };
  }

  async function searchMulti(query) {
    const data = await request('/search/multi', { query, include_adult: 'false' });
    return (data.results || [])
      .filter((r) => r.media_type === 'movie' || r.media_type === 'tv')
      .map((r) => normalizeItem(r));
  }

  async function fetchDetails(tmdbId, mediaType) {
    const endpoint = mediaType === 'tv' ? `/tv/${tmdbId}` : `/movie/${tmdbId}`;
    const data = await request(endpoint, { append_to_response: 'videos,credits' });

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
          label: 'Official Trailer',
          type: 'iframe',
          url: `https://www.youtube.com/embed/${trailer.key}?autoplay=1&rel=0`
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

    return {
      director,
      duration,
      genres: (data.genres || []).map((g) => g.name),
      overview: data.overview || 'No synopsis available.',
      trailerSource,
      seasons: validSeasons && validSeasons.length ? validSeasons : mediaType === 'tv' ? [{ seasonNumber: 1, episodes: null }] : undefined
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
    setLocalApiKey,
    isConfigured,
    fetchHomeCatalog,
    searchMulti,
    fetchDetails,
    fetchSeasonEpisodes
  };
})();
