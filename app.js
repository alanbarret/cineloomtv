(() => {
  'use strict';

  const STORAGE_KEYS = {
    MY_LIST: 'cineloomtv_mylist_v1',
    MY_LIST_ITEMS: 'cineloomtv_mylist_items_v1',
    PROGRESS: 'cineloomtv_progress_v1',
    CUSTOM: 'cineloomtv_custom_v1',
    FAILED_SERVERS: 'cineloomtv_failed_servers_v1',
    FAV_SERVER: 'cineloomtv_fav_server_v1'
  };

  const SOURCE_TIMEOUT_MS = 8000;
  const FAILED_TTL_MS = 24 * 60 * 60 * 1000;

  const state = {
    catalog: [],
    tmdbHome: null,
    tmdbSearchResults: null,
    categoryPages: {
      movie: { items: [], page: 0, totalPages: 1, loading: false },
      series: { items: [], page: 0, totalPages: 1, loading: false },
      animation: { items: [], page: 0, totalPages: 1, loading: false }
    },
    searchTimer: null,
    view: 'home',
    genre: 'All',
    query: '',
    heroIndex: 0,
    heroTimer: null,
    toastTimer: null,
    myList: loadJson(STORAGE_KEYS.MY_LIST, []),
    myListItems: loadJson(STORAGE_KEYS.MY_LIST_ITEMS, {}),
    progress: loadJson(STORAGE_KEYS.PROGRESS, {}),
    favServer: loadJson(STORAGE_KEYS.FAV_SERVER, ''),
    activeDetail: null,
    player: {
      item: null,
      seasonIdx: 0,
      episodeIdx: 0,
      sourceIdx: 0,
      hlsInstance: null,
      loadTimeout: null,
      idleTimer: null,
      upNextTimer: null
    }
  };

  const dom = {
    navbar: document.getElementById('navbar'),
    navLinks: document.querySelectorAll('.nav-link'),
    mobileNavBtns: document.querySelectorAll('.mobile-nav-btn'),
    myListCount: document.getElementById('mylist-count'),
    mobileMyListDot: document.getElementById('mobile-mylist-dot'),
    searchInput: document.getElementById('search-input'),
    searchClear: document.getElementById('search-clear'),
    heroSection: document.getElementById('hero-section'),
    heroBackdrop: document.getElementById('hero-backdrop'),
    heroBadge: document.getElementById('hero-badge'),
    heroRating: document.getElementById('hero-rating'),
    heroYear: document.getElementById('hero-year'),
    heroDuration: document.getElementById('hero-duration'),
    heroTitle: document.getElementById('hero-title'),
    heroOverview: document.getElementById('hero-overview'),
    heroGenres: document.getElementById('hero-genres'),
    heroPlayBtn: document.getElementById('hero-play-btn'),
    heroTrailerBtn: document.getElementById('hero-trailer-btn'),
    heroInfoBtn: document.getElementById('hero-info-btn'),
    heroListBtn: document.getElementById('hero-list-btn'),
    heroDots: document.getElementById('hero-dots'),
    filterBar: document.getElementById('filter-bar'),
    viewHeading: document.getElementById('view-heading'),
    viewCount: document.getElementById('view-count'),
    genreChips: document.getElementById('genre-chips'),
    catalogContainer: document.getElementById('catalog-container'),
    // Detail modal
    detailModal: document.getElementById('detail-modal'),
    detailClose: document.getElementById('detail-close'),
    detailHero: document.getElementById('detail-hero'),
    detailTitle: document.getElementById('detail-title'),
    detailMeta: document.getElementById('detail-meta'),
    detailOverview: document.getElementById('detail-overview'),
    detailDirector: document.getElementById('detail-director'),
    detailGenres: document.getElementById('detail-genres'),
    detailLicense: document.getElementById('detail-license'),
    detailSourcesCount: document.getElementById('detail-sources-count'),
    detailPlayBtn: document.getElementById('detail-play-btn'),
    detailTrailerBtn: document.getElementById('detail-trailer-btn'),
    detailListBtn: document.getElementById('detail-list-btn'),
    detailEpisodesWrap: document.getElementById('detail-episodes-wrap'),
    detailSeasonSelect: document.getElementById('detail-season-select'),
    detailEpisodesList: document.getElementById('detail-episodes-list'),
    // Watch page / Player overlay
    playerModal: document.getElementById('player-modal'),
    playerAmbient: document.getElementById('player-ambient'),
    lightsOutBackdrop: document.getElementById('lights-out-backdrop'),
    playerShell: document.getElementById('player-shell'),
    playerContainer: document.getElementById('player-container'),
    playerStage: document.getElementById('player-stage'),
    playerDirectBar: document.getElementById('player-direct-bar'),
    playerTitle: document.getElementById('player-title'),
    playerActiveServer: document.getElementById('player-active-server'),
    playerSubtitle: document.getElementById('player-subtitle'),
    playerServerSwitcher: document.getElementById('player-server-switcher'),
    btnServerDown: document.getElementById('btn-server-down'),
    btnPlayerInfo: document.getElementById('btn-player-info'),
    btnPlayerReload: document.getElementById('btn-player-reload'),
    btnLightsOut: document.getElementById('btn-lights-out'),
    btnTheaterMode: document.getElementById('btn-theater-mode'),
    btnPlayerFullscreen: document.getElementById('btn-player-fullscreen'),
    btnToggleMute: document.getElementById('btn-toggle-mute'),
    playerWatchlistBtn: document.getElementById('player-watchlist-btn'),
    playerTrailerBtn: document.getElementById('player-trailer-btn'),
    playerShareBtn: document.getElementById('player-share-btn'),
    playerSpeed: document.getElementById('player-speed'),
    videoEl: document.getElementById('video-element'),
    embedEl: document.getElementById('embed-element'),
    playerStatus: document.getElementById('player-status'),
    playerStatusText: document.getElementById('player-status-text'),
    upNextCard: document.getElementById('up-next-card'),
    upNextSec: document.getElementById('up-next-sec'),
    upNextTitle: document.getElementById('up-next-title'),
    upNextCancel: document.getElementById('up-next-cancel'),
    upNextPlay: document.getElementById('up-next-play'),
    btnSkipBack: document.getElementById('btn-skip-back'),
    btnSkipFwd: document.getElementById('btn-skip-fwd'),
    playerEpNav: document.getElementById('player-ep-nav'),
    playerSeasonSelect: document.getElementById('player-season-select'),
    playerEpisodesList: document.getElementById('player-episodes-list'),
    btnPrevEp: document.getElementById('btn-prev-ep'),
    btnNextEp: document.getElementById('btn-next-ep'),
    playerInfoPoster: document.getElementById('player-info-poster'),
    playerInfoTitle: document.getElementById('player-info-title'),
    playerInfoRating: document.getElementById('player-info-rating'),
    playerInfoGenres: document.getElementById('player-info-genres'),
    playerInfoOverview: document.getElementById('player-info-overview'),
    playerInfoCredits: document.getElementById('player-info-credits'),
    playerRecsSection: document.getElementById('player-recs-section'),
    playerRecsTrack: document.getElementById('player-recs-track'),
    // Trailer modal
    trailerModal: document.getElementById('trailer-modal'),
    trailerTitle: document.getElementById('trailer-title'),
    trailerClose: document.getElementById('trailer-close'),
    trailerIframe: document.getElementById('trailer-iframe'),
    // Toast
    toast: document.getElementById('toast')
  };

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // ignore quota errors
    }
  }

  function showToast(message) {
    if (state.toastTimer) clearTimeout(state.toastTimer);
    dom.toast.textContent = message;
    dom.toast.hidden = false;
    state.toastTimer = setTimeout(() => {
      dom.toast.hidden = true;
    }, 2600);
  }

  function getFeaturedItems() {
    const featured = state.catalog.filter((i) => i.featured);
    return featured.length ? featured : state.catalog.slice(0, 3);
  }

  function isInMyList(id) {
    return state.myList.includes(id);
  }

  function findItemById(id) {
    const catItems = [
      ...state.categoryPages.movie.items,
      ...state.categoryPages.series.items,
      ...state.categoryPages.animation.items
    ];
    return (
      state.catalog.find((c) => c.id === id) ||
      catItems.find((c) => c.id === id) ||
      (state.tmdbSearchResults || []).find((c) => c.id === id) ||
      state.myListItems[id] ||
      null
    );
  }

  function toggleMyList(id, itemOverride = null) {
    const item = itemOverride || findItemById(id);
    const added = !isInMyList(id);
    if (added) {
      state.myList = [id, ...state.myList];
      if (item) {
        state.myListItems[id] = item;
        saveJson(STORAGE_KEYS.MY_LIST_ITEMS, state.myListItems);
      }
      showToast(item ? `Added “${item.title}” to My List` : 'Added to My List');
    } else {
      state.myList = state.myList.filter((x) => x !== id);
      delete state.myListItems[id];
      saveJson(STORAGE_KEYS.MY_LIST_ITEMS, state.myListItems);
      showToast(item ? `Removed “${item.title}” from My List` : 'Removed from My List');
    }
    saveJson(STORAGE_KEYS.MY_LIST, state.myList);
    updateMyListBadge();
    renderHero();
    if (state.activeDetail && state.activeDetail.id === id) {
      updateDetailListButton(id);
    }
    renderCatalog();
  }

  function updateMyListBadge() {
    const count = state.myList.length;
    dom.myListCount.textContent = String(count);
    dom.myListCount.hidden = count === 0;
    dom.mobileMyListDot.hidden = count === 0;
  }

  // Hero Rendering
  function renderHero() {
    const items = getFeaturedItems();
    const item = items[state.heroIndex % items.length];
    if (!item) return;

    dom.heroBackdrop.style.backgroundImage = `url("${item.backdrop}")`;
    dom.heroBadge.textContent = item.mediaType === 'tv' ? 'FEATURED SERIES' : 'FEATURED FILM';
    dom.heroRating.textContent = `★ ${item.rating.toFixed(1)}`;
    dom.heroYear.textContent = String(item.year);
    dom.heroDuration.textContent = item.duration;
    dom.heroTitle.textContent = item.title;
    dom.heroOverview.textContent = item.overview;

    dom.heroGenres.innerHTML = item.genres
      .map((g) => `<span class="genre-tag">${escapeHtml(g)}</span>`)
      .join('');

    dom.heroPlayBtn.onclick = () => openPlayer(item);
    dom.heroTrailerBtn.onclick = () => openTrailer(item);
    dom.heroInfoBtn.onclick = () => openDetail(item);
    dom.heroListBtn.onclick = () => toggleMyList(item.id, item);
    dom.heroListBtn.querySelector('span').textContent = isInMyList(item.id)
      ? 'In My List'
      : 'My List';

    dom.heroDots.innerHTML = items
      .map(
        (_, idx) =>
          `<button class="hero-dot ${idx === state.heroIndex ? 'active' : ''}" data-idx="${idx}" aria-label="Show slide ${idx + 1}"></button>`
      )
      .join('');

    dom.heroDots.querySelectorAll('.hero-dot').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.heroIndex = Number(btn.dataset.idx);
        renderHero();
        resetHeroTimer();
      });
    });
  }

  function resetHeroTimer() {
    if (state.heroTimer) clearInterval(state.heroTimer);
    state.heroTimer = setInterval(() => {
      if (state.view === 'home' && !state.query && dom.playerModal.hidden && dom.detailModal.hidden) {
        const items = getFeaturedItems();
        if (!items.length) return;
        state.heroIndex = (state.heroIndex + 1) % items.length;
        renderHero();
      }
    }, 8000);
  }

  // Paginated TMDB Category Loader
  async function loadMoreCategory(category, pagesToFetch = 1) {
    const bucket = state.categoryPages[category];
    if (!bucket || bucket.loading || !window.CINELOOMTV_TMDB?.isConfigured()) return;
    if (bucket.page > 0 && bucket.page >= bucket.totalPages) return;

    bucket.loading = true;
    renderCatalog();

    try {
      for (let i = 0; i < pagesToFetch; i += 1) {
        const nextPage = bucket.page + 1;
        if (bucket.page > 0 && nextPage > bucket.totalPages) break;
        const res = await window.CINELOOMTV_TMDB.fetchCategoryPage(category, nextPage);
        bucket.page = nextPage;
        bucket.totalPages = res.totalPages || 1;
        const existingIds = new Set(bucket.items.map((x) => x.id));
        res.items.forEach((it) => {
          if (!existingIds.has(it.id)) {
            existingIds.add(it.id);
            bucket.items.push(it);
          }
        });
      }
    } catch {
      showToast('Could not load more titles from TMDB');
    } finally {
      bucket.loading = false;
      renderCatalog();
    }
  }

  // Catalog & Rows Rendering
  function renderCatalog() {
    const isSearching = state.query.trim().length > 0;
    const isHome = state.view === 'home' && !isSearching;

    dom.heroSection.hidden = !isHome;
    dom.filterBar.hidden = isHome;

    if (isHome) {
      renderHomeRows();
    } else {
      renderFilteredGrid();
    }
  }

  function renderHomeRows() {
    const sections = [];

    const continueItems = Object.entries(state.progress)
      .filter(([, p]) => p && p.time > 3 && p.duration > 0 && p.time / p.duration < 0.96)
      .sort((a, b) => (b[1].updatedAt || 0) - (a[1].updatedAt || 0))
      .map(([id]) => findItemById(id))
      .filter(Boolean);

    if (continueItems.length) {
      sections.push({ title: 'Continue Watching', items: continueItems, showProgress: true });
    }

    if (state.tmdbHome) {
      sections.push({ title: 'Top Trending', items: state.tmdbHome.trending, ranked: true });
      sections.push({ title: 'Popular Movies', items: state.tmdbHome.popularMovies });
      sections.push({ title: 'Popular Series', items: state.tmdbHome.popularSeries });
      sections.push({ title: 'Top Rated Movies', items: state.tmdbHome.topRatedMovies });
      sections.push({ title: 'Top Rated Series', items: state.tmdbHome.topRatedSeries });
      sections.push({ title: 'Animation & Anime', items: state.tmdbHome.animated });
    }

    dom.catalogContainer.innerHTML = '';
    if (!sections.length) {
      dom.catalogContainer.innerHTML = `
        <div class="empty-state">
          <h3>Loading catalog…</h3>
          <p>Fetching movies, series, and animations from TMDB.</p>
        </div>
      `;
      return;
    }

    sections.forEach((sec) => {
      if (!sec.items.length) return;
      const sectionEl = document.createElement('section');
      sectionEl.className = 'row-section';
      sectionEl.innerHTML = `
        <div class="row-header">
          <h2 class="row-title">${escapeHtml(sec.title)}</h2>
          <div class="row-arrows">
            <button class="row-arrow" data-dir="-1" aria-label="Scroll left">‹</button>
            <button class="row-arrow" data-dir="1" aria-label="Scroll right">›</button>
          </div>
        </div>
        <div class="row-track ${sec.ranked ? 'ranked-track' : ''}"></div>
      `;
      const track = sectionEl.querySelector('.row-track');
      sec.items.forEach((item, idx) => {
        const card = createMediaCard(item, sec.showProgress);
        if (sec.ranked) {
          const wrap = document.createElement('div');
          wrap.className = 'ranked-item';
          const num = document.createElement('span');
          num.className = 'rank-num';
          num.setAttribute('aria-hidden', 'true');
          num.textContent = String(idx + 1);
          wrap.appendChild(num);
          wrap.appendChild(card);
          track.appendChild(wrap);
        } else {
          track.appendChild(card);
        }
      });

      sectionEl.querySelectorAll('.row-arrow').forEach((btn) => {
        btn.addEventListener('click', () => {
          const dir = Number(btn.dataset.dir);
          track.scrollBy({ left: dir * 560, behavior: 'smooth' });
        });
      });

      dom.catalogContainer.appendChild(sectionEl);
    });
  }

  function renderFilteredGrid() {
    const q = state.query.trim().toLowerCase();
    const isCategoryView = !q && ['movie', 'series', 'animation'].includes(state.view);
    const bucket = isCategoryView ? state.categoryPages[state.view] : null;

    if (bucket && bucket.page === 0 && !bucket.loading && window.CINELOOMTV_TMDB?.isConfigured()) {
      loadMoreCategory(state.view, 2);
    }

    let items = [];
    if (q) {
      items = state.tmdbSearchResults ? [...state.tmdbSearchResults] : [...state.catalog];
    } else if (state.view === 'mylist') {
      items = state.myList.map((id) => findItemById(id)).filter(Boolean);
    } else if (bucket) {
      // Combine paginated discover items + any matching home items
      const seen = new Set();
      const addIfMatch = (it) => {
        if (!it || seen.has(it.id)) return;
        const match =
          state.view === 'animation'
            ? it.type === 'animation' || it.isAnimation
            : state.view === 'series'
            ? it.mediaType === 'tv'
            : it.mediaType === 'movie';
        if (match) {
          seen.add(it.id);
          items.push(it);
        }
      };
      bucket.items.forEach(addIfMatch);
      state.catalog.forEach(addIfMatch);
    }

    const headings = {
      home: 'Search Results',
      movie: 'Movies',
      series: 'Series',
      animation: 'Animation & Anime',
      mylist: 'My List'
    };

    const genres = ['All', ...new Set(items.flatMap((i) => i.genres))];
    if (!genres.includes(state.genre)) state.genre = 'All';

    dom.viewHeading.textContent = q ? `Results for “${state.query.trim()}”` : headings[state.view];
    dom.genreChips.innerHTML = genres
      .map(
        (g) =>
          `<button class="genre-chip ${g === state.genre ? 'active' : ''}" data-genre="${escapeHtml(g)}">${escapeHtml(g)}</button>`
      )
      .join('');

    dom.genreChips.querySelectorAll('.genre-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        state.genre = chip.dataset.genre;
        renderFilteredGrid();
      });
    });

    if (state.genre !== 'All') {
      items = items.filter((i) => i.genres.includes(state.genre));
    }

    if (q && !state.tmdbSearchResults) {
      items = items.filter(
        (i) =>
          i.title.toLowerCase().includes(q) ||
          i.overview.toLowerCase().includes(q) ||
          i.director.toLowerCase().includes(q) ||
          i.genres.some((g) => g.toLowerCase().includes(q))
      );
    }

    dom.viewCount.textContent = `${items.length} title${items.length === 1 ? '' : 's'}`;

    dom.catalogContainer.innerHTML = '';
    if (!items.length) {
      dom.catalogContainer.innerHTML = `
        <div class="empty-state">
          <h3>${bucket?.loading ? 'Loading titles…' : 'No titles found'}</h3>
          <p>${
            bucket?.loading
              ? 'Fetching catalog from TMDB.'
              : state.view === 'mylist'
              ? 'Tap the bookmark icon on any poster to save it here.'
              : 'Try a different search term or switch categories.'
          }</p>
        </div>
      `;
      return;
    }

    const grid = document.createElement('div');
    grid.className = 'catalog-grid';
    items.forEach((item) => grid.appendChild(createMediaCard(item, true)));
    dom.catalogContainer.appendChild(grid);

    if (bucket && bucket.page < bucket.totalPages) {
      const wrap = document.createElement('div');
      wrap.className = 'load-more-wrap';
      const btn = document.createElement('button');
      btn.className = 'btn btn-secondary';
      btn.textContent = bucket.loading ? 'Loading more…' : 'Load More';
      btn.disabled = bucket.loading;
      btn.addEventListener('click', () => loadMoreCategory(state.view, 1));
      wrap.appendChild(btn);
      dom.catalogContainer.appendChild(wrap);
    }
  }

  function createMediaCard(item, showProgress = false) {
    const card = document.createElement('article');
    card.className = 'media-card';
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', `${item.title} (${item.year})`);

    const prog = state.progress[item.id];
    const pct =
      showProgress && prog && prog.duration > 0
        ? Math.min(100, Math.round((prog.time / prog.duration) * 100))
        : 0;
    const saved = isInMyList(item.id);

    card.innerHTML = `
      <div class="card-poster-wrap">
        <img class="card-poster" src="${item.poster}" alt="${escapeHtml(item.title)}" loading="lazy" />
        <div class="card-top-badges">
          <span class="badge-dark">${item.type === 'series' ? 'SERIES' : 'HD'}</span>
          <span class="badge-dark badge-rating">★ ${item.rating.toFixed(1)}</span>
        </div>
        <div class="card-overlay">
          <span class="card-play-circle" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
          </span>
        </div>
        <button class="card-bookmark-btn ${saved ? 'saved' : ''}" aria-label="${saved ? 'Remove from My List' : 'Add to My List'}" title="${saved ? 'Remove from My List' : 'Add to My List'}">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="${saved ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2">
            <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
          </svg>
        </button>
        ${
          pct > 1
            ? `<div class="card-progress-bar"><div class="card-progress-fill" style="width:${pct}%"></div></div>`
            : ''
        }
      </div>
      <div class="card-info">
        <h3 class="card-title">${escapeHtml(item.title)}</h3>
        <div class="card-sub">
          <span>${item.year} · ${escapeHtml(item.genres[0] || '')}</span>
          <span>${escapeHtml(item.duration)}</span>
        </div>
      </div>
    `;

    card.querySelector('.card-bookmark-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      toggleMyList(item.id, item);
    });

    card.addEventListener('click', () => openDetail(item));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openDetail(item);
      }
    });
    return card;
  }

  function renderDetailEpisodes(item, seasonIdx) {
    const season = item.seasons?.[seasonIdx];
    if (!season) return;

    if (item.isTmdb && !Array.isArray(season.episodes)) {
      dom.detailEpisodesList.innerHTML = '<div class="meta-text" style="padding:10px 0;">Loading episodes…</div>';
      window.CINELOOMTV_TMDB.fetchSeasonEpisodes(item.tmdbId, season.seasonNumber)
        .then((eps) => {
          season.episodes = eps;
          if (state.activeDetail?.id === item.id && Number(dom.detailSeasonSelect.value) === seasonIdx) {
            renderDetailEpisodes(item, seasonIdx);
          }
        })
        .catch(() => {
          if (state.activeDetail?.id === item.id) {
            dom.detailEpisodesList.innerHTML = '<div class="meta-text">Could not load episodes.</div>';
          }
        });
      return;
    }

    const eps = season.episodes || [];
    dom.detailEpisodesList.innerHTML = '';
    if (!eps.length) {
      dom.detailEpisodesList.innerHTML = '<div class="meta-text">No episodes available.</div>';
      return;
    }

    eps.forEach((ep, epIdx) => {
      const btn = document.createElement('button');
      btn.className = 'episode-item';
      btn.innerHTML = `
        <span class="episode-num">${ep.number}</span>
        <div class="episode-info">
          <div class="episode-title">${escapeHtml(ep.title)}</div>
          <div class="episode-desc">${escapeHtml(ep.overview)}</div>
        </div>
        <span class="meta-text">${escapeHtml(ep.duration)}</span>
      `;
      btn.addEventListener('click', () => {
        closeDetail({ skipHistory: true });
        openPlayer(item, seasonIdx, epIdx, { replaceHistory: true });
      });
      dom.detailEpisodesList.appendChild(btn);
    });
  }

  function refreshDetailMeta(item) {
    dom.detailMeta.innerHTML = `
      <span class="rating-pill">★ ${item.rating.toFixed(1)}</span>
      <span>${item.year}</span>
      <span>${escapeHtml(item.duration)}</span>
      <span class="quality-badge">HD</span>
    `;
    dom.detailOverview.textContent = item.overview;
    dom.detailDirector.textContent = item.director;
    dom.detailGenres.textContent = item.genres.join(', ');
    dom.detailLicense.textContent = item.license;

    const configuredCount = (window.CINELOOMTV_CONFIG?.embedServers || []).length;
    const directCount = item.seasons?.[0]?.episodes?.[0]?.sources?.length ?? item.sources?.length ?? 0;
    const totalSources = directCount + configuredCount;
    dom.detailSourcesCount.textContent = `${totalSources} server${totalSources === 1 ? '' : 's'} available`;
  }

  // Detail Modal
  function openDetail(item) {
    state.activeDetail = item;
    dom.detailHero.style.backgroundImage = `url("${item.backdrop}")`;
    dom.detailTitle.textContent = item.title;
    refreshDetailMeta(item);

    updateDetailListButton(item.id);
    dom.detailPlayBtn.onclick = () => {
      closeDetail({ skipHistory: true });
      openPlayer(item, 0, 0, { replaceHistory: true });
    };
    dom.detailTrailerBtn.onclick = () => openTrailer(item);
    dom.detailListBtn.onclick = () => toggleMyList(item.id, item);

    const setupSeasonsUi = () => {
      if (item.seasons && item.seasons.length) {
        dom.detailEpisodesWrap.hidden = false;
        dom.detailSeasonSelect.innerHTML = item.seasons
          .map((s, idx) => `<option value="${idx}">Season ${s.seasonNumber}</option>`)
          .join('');
        dom.detailSeasonSelect.onchange = (e) => renderDetailEpisodes(item, Number(e.target.value));
        renderDetailEpisodes(item, 0);
      } else {
        dom.detailEpisodesWrap.hidden = true;
      }
    };

    setupSeasonsUi();

    if (item.isTmdb && !item.detailsLoaded && window.CINELOOMTV_TMDB.isConfigured()) {
      window.CINELOOMTV_TMDB.fetchDetails(item.tmdbId, item.mediaType)
        .then((details) => {
          item.director = details.director;
          item.duration = details.duration;
          if (details.genres.length) item.genres = details.genres;
          item.overview = details.overview;
          item.trailerSource = details.trailerSource;
          if (details.seasons) item.seasons = details.seasons;
          item.detailsLoaded = true;
          if (state.activeDetail?.id === item.id) {
            refreshDetailMeta(item);
            setupSeasonsUi();
          }
        })
        .catch(() => {
          if (state.activeDetail?.id === item.id && item.director === 'Loading…') {
            dom.detailDirector.textContent = '—';
          }
        });
    }

    dom.detailModal.hidden = false;
    document.body.style.overflow = 'hidden';
    history.pushState({ view: state.view, modal: 'detail', itemId: item.id }, '', `#title/${item.id}`);
  }

  function updateDetailListButton(id) {
    dom.detailListBtn.textContent = isInMyList(id) ? '✓ In My List' : '+ My List';
  }

  function closeDetail({ fromPopstate = false, skipHistory = false } = {}) {
    if (dom.detailModal.hidden) return;
    if (!fromPopstate && !skipHistory && history.state?.modal === 'detail') {
      history.back();
      return;
    }
    dom.detailModal.hidden = true;
    state.activeDetail = null;
    if (dom.playerModal.hidden) document.body.style.overflow = '';
  }

  // Ad-Free Video Player (MP4 + HLS via hls.js + Configured Embeds + Auto Failover + Up Next)
  function openPlayer(item, seasonIdx = 0, episodeIdx = 0, { replaceHistory = false } = {}) {
    state.player.item = item;
    state.player.seasonIdx = seasonIdx;
    state.player.episodeIdx = episodeIdx;
    state.player.sourceIdx = 0;

    dom.playerModal.hidden = false;
    document.body.style.overflow = 'hidden';
    const nextState = { view: state.view, modal: 'player', itemId: item.id };
    if (replaceHistory) {
      history.replaceState(nextState, '', `#watch/${item.id}`);
    } else {
      history.pushState(nextState, '', `#watch/${item.id}`);
    }
    dom.playerModal.scrollTop = 0;
    bumpPlayerActivity();

    if (item.isTmdb && !item.detailsLoaded && window.CINELOOMTV_TMDB.isConfigured()) {
      renderPlayerInfo(item);
      showStatus('Fetching TMDB details…');
      window.CINELOOMTV_TMDB.fetchDetails(item.tmdbId, item.mediaType)
        .then((details) => {
          item.director = details.director;
          item.cast = details.cast;
          item.duration = details.duration;
          if (details.genres.length) item.genres = details.genres;
          item.overview = details.overview;
          item.trailerSource = details.trailerSource;
          item.recommendations = details.recommendations;
          if (details.seasons) item.seasons = details.seasons;
          item.detailsLoaded = true;
          if (state.player.item?.id === item.id) {
            loadCurrentMedia();
          }
        })
        .catch(() => {
          if (state.player.item?.id === item.id) loadCurrentMedia();
        });
      return;
    }

    loadCurrentMedia();
  }

  function readFailedServers() {
    const arr = loadJson(STORAGE_KEYS.FAILED_SERVERS, []);
    if (!Array.isArray(arr)) return [];
    const now = Date.now();
    return arr.filter((f) => f && f.id && now - f.at < FAILED_TTL_MS);
  }

  function markServerFailed(id) {
    if (!id) return;
    const next = readFailedServers().filter((f) => f.id !== id);
    next.push({ id, at: Date.now() });
    saveJson(STORAGE_KEYS.FAILED_SERVERS, next);
  }

  function markServerOk(id) {
    if (!id) return;
    saveJson(
      STORAGE_KEYS.FAILED_SERVERS,
      readFailedServers().filter((f) => f.id !== id)
    );
  }

  function buildConfiguredEmbedSources(item, seasonIdx, episodeIdx) {
    const rawServers = window.CINELOOMTV_CONFIG?.embedServers;
    if (!Array.isArray(rawServers) || !rawServers.length) return [];

    const failedIds = new Set(readFailedServers().map((f) => f.id));
    const mediaType = item.mediaType || (item.type === 'series' ? 'tv' : 'movie');
    const mediaId = encodeURIComponent(String(item.tmdbId || item.id));
    const seasonNum = item.seasons?.[seasonIdx]?.seasonNumber ?? 1;
    const epNum = item.seasons?.[seasonIdx]?.episodes?.[episodeIdx]?.number ?? episodeIdx + 1;

    const validServers = [...rawServers]
      .filter((s) => s && typeof s.name === 'string' && typeof s.template === 'string')
      .sort((a, b) => (a.priority ?? 99) - (b.priority ?? 99))
      .map((s, idx) => ({
        ...s,
        displayName: `Server ${idx + 1}`
      }));

    return validServers
      .sort((a, b) => {
        const fa = failedIds.has(a.id || a.name) ? 1 : 0;
        const fb = failedIds.has(b.id || b.name) ? 1 : 0;
        if (fa !== fb) return fa - fb;
        return (a.priority ?? 99) - (b.priority ?? 99);
      })
      .map((s, idx) => {
        const tmpl = mediaType === 'tv' && s.tvTemplate ? s.tvTemplate : s.template;
        const url = tmpl
          .replace(/\{type\}/g, mediaType)
          .replace(/\{tmdbId\}/g, mediaId)
          .replace(/\{id\}/g, mediaId)
          .replace(/\{season\}/g, String(seasonNum))
          .replace(/\{episode\}/g, String(epNum));
        return {
          id: s.id || `embed-${idx + 1}`,
          label: s.displayName,
          badge: s.badge || '',
          type: 'iframe',
          url
        };
      });
  }

  function getSourceKey(src) {
    return src.id || src.label;
  }

  function toggleFavoriteServer(src) {
    const key = getSourceKey(src);
    if (state.favServer === key) {
      state.favServer = '';
      saveJson(STORAGE_KEYS.FAV_SERVER, '');
      showToast(`Removed “${src.label}” from favorite`);
    } else {
      state.favServer = key;
      saveJson(STORAGE_KEYS.FAV_SERVER, key);
      showToast(`Starred “${src.label}” — it will load first`);
    }
    renderServerGrid();
  }

  async function openTrailer(item) {
    if (!item) return;
    if (!item.trailerSource && item.isTmdb && !item.detailsLoaded && window.CINELOOMTV_TMDB?.isConfigured()) {
      showToast('Loading trailer…');
      try {
        const details = await window.CINELOOMTV_TMDB.fetchDetails(item.tmdbId, item.mediaType);
        item.director = details.director;
        item.duration = details.duration;
        if (details.genres.length) item.genres = details.genres;
        item.overview = details.overview;
        item.trailerSource = details.trailerSource;
        if (details.seasons) item.seasons = details.seasons;
        item.detailsLoaded = true;
      } catch {
        // handled below
      }
    }

    if (!item.trailerSource?.url) {
      showToast('No official trailer available for this title');
      return;
    }

    dom.trailerTitle.textContent = `${item.title} — Official Trailer`;
    dom.trailerIframe.src = item.trailerSource.url;
    dom.trailerModal.hidden = false;
    document.body.style.overflow = 'hidden';
    history.pushState({ view: state.view, modal: 'trailer', itemId: item.id }, '', `#trailer/${item.id}`);
  }

  function closeTrailer({ fromPopstate = false } = {}) {
    if (dom.trailerModal.hidden) return;
    if (!fromPopstate && history.state?.modal === 'trailer') {
      history.back();
      return;
    }
    dom.trailerIframe.src = 'about:blank';
    dom.trailerModal.hidden = true;
    if (dom.playerModal.hidden && dom.detailModal.hidden) {
      document.body.style.overflow = '';
    }
  }

  function getActiveMediaSources() {
    const { item, seasonIdx, episodeIdx } = state.player;
    if (!item) return [];
    const directSources = (
      item.seasons && item.seasons[seasonIdx] && Array.isArray(item.seasons[seasonIdx].episodes)
        ? item.seasons[seasonIdx].episodes[episodeIdx]?.sources || []
        : item.sources || []
    ).map((s, i) => ({
      id: s.id || `direct-${i + 1}`,
      badge: 'HD',
      badgeTone: 'gold',
      ...s
    }));
    const configuredEmbeds = buildConfiguredEmbedSources(item, seasonIdx, episodeIdx).map((s) => ({
      badge: s.badge || '',
      badgeTone: s.badge === 'AD-FREE' || s.badge === 'ADS FREE' ? 'green' : 'gold',
      ...s
    }));

    const combined = item.isTmdb
      ? [...configuredEmbeds, ...directSources]
      : [...directSources, ...configuredEmbeds];

    if (state.favServer) {
      const favIdx = combined.findIndex((s) => getSourceKey(s) === state.favServer);
      if (favIdx > 0) {
        const [fav] = combined.splice(favIdx, 1);
        combined.unshift(fav);
      }
    }
    return combined;
  }

  function updatePlayerWatchlistButton() {
    const item = state.player.item;
    if (!item || !dom.playerWatchlistBtn) return;
    const saved = isInMyList(item.id);
    dom.playerWatchlistBtn.classList.toggle('saved', saved);
    dom.playerWatchlistBtn.querySelector('span').textContent = saved ? 'In My List' : 'My List';
  }

  function renderServerGrid() {
    const sources = getActiveMediaSources();
    const activeIdx = state.player.sourceIdx;

    dom.playerServerSwitcher.innerHTML = '';
    sources.forEach((src, idx) => {
      const key = getSourceKey(src);
      const isFav = state.favServer === key;

      const card = document.createElement('div');
      card.className = `server-card ${idx === activeIdx ? 'active' : ''}`;
      card.setAttribute('role', 'button');
      card.tabIndex = 0;

      const badgeHtml = src.badge
        ? `<span class="server-badge ${src.badgeTone === 'green' ? 'server-badge-green' : 'server-badge-gold'}">${escapeHtml(src.badge)}</span>`
        : '';

      card.innerHTML = `
        <div class="server-card-left">
          <span class="server-rack-icon" aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="2" y="3" width="20" height="7" rx="2"/><rect x="2" y="14" width="20" height="7" rx="2"/>
              <line x1="6" y1="6.5" x2="6.01" y2="6.5"/><line x1="6" y1="17.5" x2="6.01" y2="17.5"/>
            </svg>
          </span>
          <span class="server-name">${escapeHtml(src.label)}</span>
          ${badgeHtml}
        </div>
        <button class="server-star-btn ${isFav ? 'starred' : ''}" type="button" aria-label="${isFav ? 'Unstar favorite server' : 'Star as favorite server'}" title="${isFav ? 'Favorite server' : 'Star to always load first'}">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="${isFav ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
          </svg>
        </button>
      `;

      card.querySelector('.server-star-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        toggleFavoriteServer(src);
      });

      const selectSource = () => {
        if (state.player.sourceIdx === idx) return;
        const currentTime = !dom.videoEl.hidden ? dom.videoEl.currentTime || 0 : 0;
        state.player.sourceIdx = idx;
        showToast(`Switched to ${src.label}`);
        loadCurrentMedia();
        if (currentTime > 2 && src.type !== 'iframe') {
          dom.videoEl.addEventListener(
            'loadedmetadata',
            () => {
              dom.videoEl.currentTime = currentTime;
            },
            { once: true }
          );
        }
      };

      card.addEventListener('click', selectSource);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectSource();
        }
      });

      dom.playerServerSwitcher.appendChild(card);
    });
  }

  function clearSourceTimeout() {
    if (state.player.loadTimeout) {
      clearTimeout(state.player.loadTimeout);
      state.player.loadTimeout = null;
    }
  }

  function cancelUpNext() {
    if (state.player.upNextTimer) {
      clearInterval(state.player.upNextTimer);
      state.player.upNextTimer = null;
    }
    dom.upNextCard.hidden = true;
  }

  function switchToNextSource(reason = 'manual') {
    const sources = getActiveMediaSources();
    const current = sources[state.player.sourceIdx];
    if (current?.id) markServerFailed(current.id);
    if (sources.length <= 1) {
      showStatus('Stream unavailable — try again later.');
      return;
    }
    const nextIdx = (state.player.sourceIdx + 1) % sources.length;
    const currentTime = !dom.videoEl.hidden ? dom.videoEl.currentTime || 0 : 0;
    state.player.sourceIdx = nextIdx;
    showToast(
      reason === 'auto'
        ? `Auto-switched to ${sources[nextIdx].label}`
        : `Switched to ${sources[nextIdx].label}`
    );
    loadCurrentMedia();
    if (currentTime > 2 && sources[nextIdx].type !== 'iframe') {
      dom.videoEl.addEventListener(
        'loadedmetadata',
        () => {
          dom.videoEl.currentTime = currentTime;
        },
        { once: true }
      );
    }
  }

  function setLightsOut(enabled) {
    dom.playerModal.classList.toggle('lights-out', enabled);
    dom.lightsOutBackdrop.hidden = !enabled;
    dom.btnLightsOut.classList.toggle('active', enabled);
  }

  function renderPlayerInfo(item) {
    if (!item) return;
    dom.playerInfoPoster.src = item.poster || '';
    dom.playerInfoPoster.alt = item.title || '';
    dom.playerInfoTitle.textContent = item.title || '';
    dom.playerInfoRating.textContent = `★ ${(item.rating || 0).toFixed(1)}`;
    dom.playerInfoGenres.innerHTML = (item.genres || [])
      .map((g) => `<span class="genre-tag">${escapeHtml(g)}</span>`)
      .join('');
    dom.playerInfoOverview.textContent = item.overview || '';

    const parts = [];
    if (item.director && item.director !== 'Loading…' && item.director !== '—') {
      parts.push(`<strong>Director:</strong> ${escapeHtml(item.director)}`);
    }
    if (Array.isArray(item.cast) && item.cast.length) {
      parts.push(`<strong>Cast:</strong> ${escapeHtml(item.cast.join(', '))}`);
    }
    dom.playerInfoCredits.innerHTML = parts.join(' &nbsp;·&nbsp; ');

    const recs = item.recommendations || [];
    if (recs.length) {
      dom.playerRecsSection.hidden = false;
      dom.playerRecsTrack.innerHTML = '';
      recs.forEach((rec) => {
        const card = createMediaCard(rec, false);
        card.addEventListener(
          'click',
          (e) => {
            if (e.target.closest('.card-bookmark-btn')) return;
            e.preventDefault();
            e.stopImmediatePropagation();
            openPlayer(rec, 0, 0, { replaceHistory: true });
          },
          { capture: true }
        );
        dom.playerRecsTrack.appendChild(card);
      });
    } else {
      dom.playerRecsSection.hidden = true;
    }
  }

  function renderPlayerEpisodes(item, seasonIdx) {
    if (!item.seasons || !item.seasons.length) {
      dom.playerEpNav.hidden = true;
      return;
    }
    dom.playerEpNav.hidden = false;

    if (dom.playerSeasonSelect.options.length !== item.seasons.length) {
      dom.playerSeasonSelect.innerHTML = item.seasons
        .map((s, idx) => `<option value="${idx}">Season ${s.seasonNumber}</option>`)
        .join('');
    }
    dom.playerSeasonSelect.value = String(seasonIdx);
    dom.playerSeasonSelect.onchange = (e) => {
      state.player.seasonIdx = Number(e.target.value);
      state.player.episodeIdx = 0;
      loadCurrentMedia();
    };

    const season = item.seasons[seasonIdx];
    if (!season) return;

    if (item.isTmdb && !Array.isArray(season.episodes)) {
      dom.playerEpisodesList.innerHTML = '<div class="meta-text" style="padding:8px 0;">Loading episodes…</div>';
      window.CINELOOMTV_TMDB.fetchSeasonEpisodes(item.tmdbId, season.seasonNumber)
        .then((eps) => {
          season.episodes = eps;
          if (state.player.item?.id === item.id && state.player.seasonIdx === seasonIdx) {
            renderPlayerEpisodes(item, seasonIdx);
            const ep = eps[state.player.episodeIdx];
            if (ep) {
              dom.playerSubtitle.textContent = `S${season.seasonNumber} · E${ep.number} — ${ep.title}`;
            }
            dom.btnPrevEp.disabled = state.player.episodeIdx <= 0;
            dom.btnNextEp.disabled = state.player.episodeIdx >= eps.length - 1;
          }
        })
        .catch(() => {
          if (state.player.item?.id === item.id) {
            dom.playerEpisodesList.innerHTML = '<div class="meta-text">Could not load episodes.</div>';
          }
        });
      return;
    }

    const eps = season.episodes || [];
    dom.btnPrevEp.disabled = state.player.episodeIdx <= 0;
    dom.btnNextEp.disabled = state.player.episodeIdx >= eps.length - 1;

    dom.playerEpisodesList.innerHTML = '';
    eps.forEach((ep, epIdx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `player-ep-card ${epIdx === state.player.episodeIdx ? 'active' : ''}`;
      btn.innerHTML = `
        <span class="player-ep-badge">E${ep.number}</span>
        <span class="player-ep-name">${escapeHtml(ep.title)}</span>
      `;
      btn.addEventListener('click', () => {
        if (state.player.episodeIdx === epIdx) return;
        state.player.episodeIdx = epIdx;
        state.player.sourceIdx = 0;
        loadCurrentMedia();
      });
      dom.playerEpisodesList.appendChild(btn);
    });
  }

  function loadCurrentMedia() {
    cancelUpNext();
    clearSourceTimeout();

    const { item, seasonIdx, episodeIdx, sourceIdx } = state.player;
    const sources = getActiveMediaSources();
    const source = sources[sourceIdx] || sources[0];

    if (dom.playerAmbient) {
      dom.playerAmbient.style.backgroundImage = item.backdrop ? `url("${item.backdrop}")` : '';
    }
    updatePlayerWatchlistButton();
    renderPlayerInfo(item);

    dom.playerTitle.textContent = item.title;
    dom.playerActiveServer.textContent = source ? source.label : 'No Server';
    if (item.seasons) {
      const season = item.seasons[seasonIdx];
      const ep = Array.isArray(season?.episodes) ? season.episodes[episodeIdx] : null;
      dom.playerSubtitle.textContent = ep
        ? `S${season.seasonNumber} · E${ep.number} — ${ep.title}`
        : `Season ${season?.seasonNumber ?? 1} · Episode ${episodeIdx + 1}`;
      renderPlayerEpisodes(item, seasonIdx);
    } else {
      dom.playerSubtitle.textContent = `${item.year} · ${item.genres.join(' / ')}`;
      dom.playerEpNav.hidden = true;
    }

    if (!source) {
      dom.playerServerSwitcher.innerHTML = '';
      dom.btnServerDown.hidden = true;
      dom.playerDirectBar.hidden = true;
      dom.videoEl.hidden = true;
      dom.embedEl.hidden = true;
      showStatus('No embed server configured — set EMBED_SERVERS in GitHub Variables.');
      return;
    }

    dom.btnServerDown.hidden = sources.length <= 1;
    renderServerGrid();

    destroyHls();
    showStatus(`Loading ${source.label}…`);

    const video = dom.videoEl;
    const iframe = dom.embedEl;

    if (source.type === 'iframe') {
      video.pause();
      video.removeAttribute('src');
      video.hidden = true;
      iframe.hidden = false;
      dom.playerDirectBar.hidden = true;

      let loaded = false;
      iframe.onload = () => {
        loaded = true;
        clearSourceTimeout();
        hideStatus();
        if (source.id) markServerOk(source.id);
      };
      iframe.src = source.url;

      if (sources.length > 1) {
        state.player.loadTimeout = setTimeout(() => {
          if (!dom.playerModal.hidden && !loaded) {
            switchToNextSource('auto');
          }
        }, SOURCE_TIMEOUT_MS);
      }
      return;
    }

    // Direct MP4 / HLS stream — always start unmuted at full volume
    iframe.onload = null;
    iframe.src = 'about:blank';
    iframe.hidden = true;
    video.hidden = false;
    video.muted = false;
    video.volume = 1;
    if (dom.btnToggleMute) dom.btnToggleMute.textContent = 'Sound On';
    dom.playerDirectBar.hidden = false;

    if (sources.length > 1) {
      state.player.loadTimeout = setTimeout(() => {
        if (!dom.playerModal.hidden && video.readyState < 2) {
          switchToNextSource('auto');
        }
      }, SOURCE_TIMEOUT_MS);
    }

    const isHls = source.type === 'hls' || source.url.includes('.m3u8');

    const startUnmutedPlay = () => {
      video.muted = false;
      video.volume = 1;
      video.play().catch(() => {
        // If browser autoplay policy requires tap, keep video unmuted for user click
      });
    };

    if (isHls && window.Hls && window.Hls.isSupported()) {
      const hls = new window.Hls({ enableWorker: true });
      state.player.hlsInstance = hls;
      hls.loadSource(source.url);
      hls.attachMedia(video);
      hls.on(window.Hls.Events.MANIFEST_PARSED, () => {
        clearSourceTimeout();
        hideStatus();
        restoreProgressIfAny(item.id);
        startUnmutedPlay();
      });
      hls.on(window.Hls.Events.ERROR, (_, data) => {
        if (data.fatal) {
          clearSourceTimeout();
          if (sources.length > 1) {
            switchToNextSource('auto');
          } else {
            showStatus('HLS stream failed to load.');
          }
        }
      });
    } else {
      video.src = source.url;
      video.onloadedmetadata = () => {
        clearSourceTimeout();
        hideStatus();
        restoreProgressIfAny(item.id);
        startUnmutedPlay();
      };
      video.onerror = () => {
        clearSourceTimeout();
        if (sources.length > 1) {
          switchToNextSource('auto');
        } else {
          showStatus('Stream failed to load.');
        }
      };
    }

    video.playbackRate = Number(dom.playerSpeed.value) || 1;
  }

  function startUpNextIfAvailable() {
    const season = state.player.item?.seasons?.[state.player.seasonIdx];
    if (!season) return;
    const nextIdx = state.player.episodeIdx + 1;
    if (nextIdx >= season.episodes.length) return;

    const nextEp = season.episodes[nextIdx];
    let remaining = 5;
    dom.upNextTitle.textContent = `E${nextEp.number} · ${nextEp.title}`;
    dom.upNextSec.textContent = String(remaining);
    dom.upNextCard.hidden = false;

    cancelUpNext();
    dom.upNextCard.hidden = false;
    state.player.upNextTimer = setInterval(() => {
      remaining -= 1;
      dom.upNextSec.textContent = String(Math.max(0, remaining));
      if (remaining <= 0) {
        cancelUpNext();
        state.player.episodeIdx = nextIdx;
        state.player.sourceIdx = 0;
        loadCurrentMedia();
      }
    }, 1000);
  }

  function bumpPlayerActivity() {
    dom.playerShell.classList.remove('idle');
    if (state.player.idleTimer) clearTimeout(state.player.idleTimer);
    state.player.idleTimer = setTimeout(() => {
      if (!dom.playerModal.hidden && !dom.videoEl.hidden && !dom.videoEl.paused) {
        dom.playerShell.classList.add('idle');
      }
    }, 3200);
  }

  function restoreProgressIfAny(id) {
    const saved = state.progress[id];
    if (saved && saved.time > 3 && saved.duration > 0 && saved.time / saved.duration < 0.94) {
      dom.videoEl.currentTime = saved.time;
    }
  }

  function destroyHls() {
    if (state.player.hlsInstance) {
      state.player.hlsInstance.destroy();
      state.player.hlsInstance = null;
    }
  }

  function closePlayer({ fromPopstate = false } = {}) {
    if (dom.playerModal.hidden) return;
    if (!fromPopstate && history.state?.modal === 'player') {
      history.back();
      return;
    }
    cancelUpNext();
    clearSourceTimeout();
    if (state.player.idleTimer) clearTimeout(state.player.idleTimer);
    saveCurrentProgress();
    destroyHls();
    dom.videoEl.pause();
    dom.videoEl.removeAttribute('src');
    dom.videoEl.load();
    dom.embedEl.onload = null;
    dom.embedEl.src = 'about:blank';
    dom.embedEl.hidden = true;
    setLightsOut(false);
    dom.playerModal.hidden = true;
    dom.playerShell.classList.remove('idle');
    document.body.style.overflow = '';
    renderCatalog();
  }

  function setView(view, { push = true } = {}) {
    const prevView = state.view;
    dom.navLinks.forEach((l) => l.classList.toggle('active', l.dataset.view === view));
    dom.mobileNavBtns.forEach((b) => b.classList.toggle('active', b.dataset.view === view));
    state.view = view;
    state.genre = 'All';
    state.query = '';
    dom.searchInput.value = '';
    dom.searchClear.hidden = true;
    renderCatalog();
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (push) {
      const basePath = window.location.pathname + window.location.search;
      if (view === 'home') {
        history.replaceState({ view: 'home', modal: null }, '', basePath);
      } else if (prevView === 'home') {
        history.pushState({ view, modal: null }, '', `#${view}`);
      } else {
        history.replaceState({ view, modal: null }, '', `#${view}`);
      }
    }
  }

  function saveCurrentProgress() {
    const { item } = state.player;
    if (!item || !dom.videoEl.duration || Number.isNaN(dom.videoEl.duration)) return;
    state.progress[item.id] = {
      time: dom.videoEl.currentTime,
      duration: dom.videoEl.duration,
      updatedAt: Date.now()
    };
    saveJson(STORAGE_KEYS.PROGRESS, state.progress);
  }

  function showStatus(msg) {
    dom.playerStatusText.textContent = msg;
    dom.playerStatus.hidden = false;
  }

  function hideStatus() {
    dom.playerStatus.hidden = true;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // Phone / Browser Back Button Navigation
  window.addEventListener('popstate', (e) => {
    const targetView = e.state?.view || 'home';
    const targetModal = e.state?.modal || null;

    if (!dom.trailerModal.hidden && targetModal !== 'trailer') {
      closeTrailer({ fromPopstate: true });
    }
    if (!dom.playerModal.hidden && targetModal !== 'player') {
      closePlayer({ fromPopstate: true });
    }
    if (!dom.detailModal.hidden && targetModal !== 'detail') {
      closeDetail({ fromPopstate: true });
    }

    if (state.view !== targetView || state.query) {
      setView(targetView, { push: false });
    }
  });

  // Event Listeners
  window.addEventListener('scroll', () => {
    dom.navbar.classList.toggle('scrolled', window.scrollY > 24);
  });

  dom.navLinks.forEach((link) => {
    link.addEventListener('click', () => setView(link.dataset.view, { push: true }));
  });

  dom.mobileNavBtns.forEach((btn) => {
    btn.addEventListener('click', () => setView(btn.dataset.view, { push: true }));
  });

  document.getElementById('brand-logo').addEventListener('click', (e) => {
    e.preventDefault();
    setView('home', { push: true });
  });

  dom.searchInput.addEventListener('input', (e) => {
    state.query = e.target.value;
    dom.searchClear.hidden = !state.query.length;
    if (state.searchTimer) clearTimeout(state.searchTimer);

    const trimmed = state.query.trim();
    if (!trimmed) {
      state.tmdbSearchResults = null;
      renderCatalog();
      return;
    }

    if (window.CINELOOMTV_TMDB.isConfigured()) {
      state.searchTimer = setTimeout(() => {
        window.CINELOOMTV_TMDB.searchMulti(trimmed)
          .then((results) => {
            if (state.query.trim() === trimmed) {
              state.tmdbSearchResults = results;
              renderCatalog();
            }
          })
          .catch(() => {
            state.tmdbSearchResults = null;
            renderCatalog();
          });
      }, 320);
    }
    renderCatalog();
  });

  dom.searchClear.addEventListener('click', () => {
    state.query = '';
    state.tmdbSearchResults = null;
    dom.searchInput.value = '';
    dom.searchClear.hidden = true;
    renderCatalog();
    dom.searchInput.focus();
  });

  dom.detailClose.addEventListener('click', () => closeDetail());
  dom.detailModal.addEventListener('click', (e) => {
    if (e.target === dom.detailModal) closeDetail();
  });

  dom.trailerClose.addEventListener('click', () => closeTrailer());
  dom.trailerModal.addEventListener('click', (e) => {
    if (e.target === dom.trailerModal) closeTrailer();
  });

  dom.btnServerDown.addEventListener('click', () => switchToNextSource('manual'));
  dom.btnPlayerReload.addEventListener('click', () => {
    const sources = getActiveMediaSources();
    const active = sources[state.player.sourceIdx] || sources[0];
    if (!active) return;
    showToast(`Reloading ${active.label}…`);
    loadCurrentMedia();
  });
  dom.btnLightsOut.addEventListener('click', () => {
    const isOn = dom.playerModal.classList.contains('lights-out');
    setLightsOut(!isOn);
    showToast(!isOn ? 'Lights Out enabled — tap outside to restore' : 'Lights restored');
  });
  dom.lightsOutBackdrop.addEventListener('click', () => setLightsOut(false));
  dom.btnTheaterMode.addEventListener('click', () => {
    const active = dom.playerContainer.classList.toggle('theater');
    dom.btnTheaterMode.classList.toggle('active', active);
  });
  dom.btnPlayerFullscreen.addEventListener('click', () => {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      const target = !dom.videoEl.hidden ? dom.videoEl : dom.playerStage;
      target.requestFullscreen?.().catch(() => {});
    }
  });
  dom.btnToggleMute.addEventListener('click', () => {
    dom.videoEl.muted = !dom.videoEl.muted;
    if (!dom.videoEl.muted && dom.videoEl.volume === 0) dom.videoEl.volume = 1;
    dom.btnToggleMute.textContent = dom.videoEl.muted ? 'Muted' : 'Sound On';
  });
  dom.btnPlayerInfo.addEventListener('click', () => {
    const item = state.player.item;
    if (!item) return;
    closePlayer({ fromPopstate: true });
    openDetail(item);
  });
  dom.playerWatchlistBtn.addEventListener('click', () => {
    const item = state.player.item;
    if (!item) return;
    toggleMyList(item.id, item);
    updatePlayerWatchlistButton();
  });
  dom.playerTrailerBtn.addEventListener('click', () => {
    const item = state.player.item;
    if (!item) return;
    openTrailer(item);
  });
  dom.playerShareBtn.addEventListener('click', async () => {
    const item = state.player.item;
    if (!item) return;
    const shareUrl = window.location.href;
    const shareData = {
      title: `${item.title} — CineloomTV`,
      text: `Watch ${item.title} on CineloomTV`,
      url: shareUrl
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch {
        // user canceled or unsupported
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast('Link copied to clipboard');
    } catch {
      showToast(shareUrl);
    }
  });
  dom.playerSpeed.addEventListener('change', (e) => {
    dom.videoEl.playbackRate = Number(e.target.value) || 1;
  });

  dom.btnSkipBack.addEventListener('click', () => {
    dom.videoEl.currentTime = Math.max(0, dom.videoEl.currentTime - 10);
  });
  dom.btnSkipFwd.addEventListener('click', () => {
    dom.videoEl.currentTime = Math.min(dom.videoEl.duration || 0, dom.videoEl.currentTime + 10);
  });

  dom.btnPrevEp.addEventListener('click', () => {
    if (state.player.episodeIdx > 0) {
      state.player.episodeIdx -= 1;
      state.player.sourceIdx = 0;
      loadCurrentMedia();
    }
  });
  dom.btnNextEp.addEventListener('click', () => {
    const season = state.player.item?.seasons?.[state.player.seasonIdx];
    if (season && Array.isArray(season.episodes) && state.player.episodeIdx < season.episodes.length - 1) {
      state.player.episodeIdx += 1;
      state.player.sourceIdx = 0;
      loadCurrentMedia();
    }
  });

  dom.upNextCancel.addEventListener('click', cancelUpNext);
  dom.upNextPlay.addEventListener('click', () => {
    cancelUpNext();
    dom.btnNextEp.click();
  });

  dom.videoEl.addEventListener('ended', startUpNextIfAvailable);
  dom.videoEl.addEventListener('play', bumpPlayerActivity);
  dom.videoEl.addEventListener('pause', () => dom.playerShell.classList.remove('idle'));
  dom.playerShell.addEventListener('mousemove', bumpPlayerActivity);
  dom.playerShell.addEventListener('touchstart', bumpPlayerActivity, { passive: true });

  let lastProgressSave = 0;
  dom.videoEl.addEventListener('timeupdate', () => {
    const now = Date.now();
    if (now - lastProgressSave > 4000) {
      lastProgressSave = now;
      saveCurrentProgress();
    }
  });

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    const inInput = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName);

    if (e.key === '/' && !inInput && dom.playerModal.hidden && dom.detailModal.hidden && dom.trailerModal.hidden) {
      e.preventDefault();
      dom.searchInput.focus();
      return;
    }

    if (e.key === 'Escape') {
      if (!dom.trailerModal.hidden) closeTrailer();
      else if (!dom.playerModal.hidden) closePlayer();
      else if (!dom.detailModal.hidden) closeDetail();
      return;
    }

    if (!dom.playerModal.hidden && !inInput) {
      bumpPlayerActivity();
      if (e.code === 'Space') {
        e.preventDefault();
        if (dom.videoEl.paused) dom.videoEl.play().catch(() => {});
        else dom.videoEl.pause();
      } else if (e.key === 'ArrowLeft') {
        dom.videoEl.currentTime = Math.max(0, dom.videoEl.currentTime - 10);
      } else if (e.key === 'ArrowRight') {
        dom.videoEl.currentTime = Math.min(dom.videoEl.duration || 0, dom.videoEl.currentTime + 10);
      } else if (e.key.toLowerCase() === 'f') {
        if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
        else dom.videoEl.requestFullscreen?.().catch(() => {});
      }
    }
  });

  async function loadTmdbCatalog({ showFeedback = false } = {}) {
    if (!window.CINELOOMTV_TMDB?.isConfigured()) return;
    try {
      const home = await window.CINELOOMTV_TMDB.fetchHomeCatalog();
      state.tmdbHome = home;

      // Merge unique TMDB items + custom streams + built-in open-licensed catalog
      const seen = new Set();
      const merged = [];
      const addAll = (arr) => {
        (arr || []).forEach((it) => {
          if (it && !seen.has(it.id)) {
            seen.add(it.id);
            merged.push(it);
          }
        });
      };

      addAll(home.trending);
      addAll(home.popularMovies);
      addAll(home.popularSeries);
      addAll(home.topRatedMovies);
      addAll(home.topRatedSeries);
      addAll(home.animated);

      state.catalog = merged;
      state.heroIndex = 0;
      renderHero();
      renderCatalog();
      if (showFeedback) showToast('TMDB connected — live catalog loaded');
    } catch {
      if (showFeedback) showToast('Could not connect to TMDB — check your API key');
    }
  }

  // Initialize
  history.replaceState({ view: 'home', modal: null }, '', window.location.pathname + window.location.search);
  updateMyListBadge();
  renderHero();
  resetHeroTimer();
  renderCatalog();
  loadTmdbCatalog();
})();
