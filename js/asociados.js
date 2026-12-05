// =========================================================================
// DATOS DE EJEMPLO (El dueño reemplazará esto por su endpoint / base de datos)
// =========================================================================
const SCANS_DATA = [
  {
    id: 'kanashi-no-scan',
    name: 'Kanashi no Scan',
    description: 'Traducción y edición de mangas, manhuas y manhwas yuri con dedicación para la comunidad.',
    logo: '../assets/logos/kanashi-no-scan.png',
    works: [
      {
        id: 'obra-1',
        title: 'Flores bajo la lluvia de otoño',
        author: 'Aoi Haruka',
        genre: 'Romance, Drama',
        status: 'En emisión',
        cover: 'https://placehold.co/300x400/2b1433/f5d0fe?text=Portada+1',
        views: 1420,
        createdAt: '2026-12-01'
      },
      {
        id: 'obra-2',
        title: 'Nuestro secreto después de clases',
        author: 'Ren Takahashi',
        genre: 'Escolar, Recuentos de la vida',
        status: 'Finalizado',
        cover: 'https://placehold.co/300x400/381842/f9a8d4?text=Portada+2',
        views: 2895,
        createdAt: '2026-11-20'
      },
      {
        id: 'obra-3',
        title: 'Luna carmesí sobre el jardín',
        author: 'Lin Mei',
        genre: 'Fantasía, Romance',
        status: 'En emisión',
        cover: 'https://placehold.co/300x400/23102b/d8b4fe?text=Portada+3',
        views: 980,
        createdAt: '2026-12-04'
      }
    ]
  }
];

// =========================================================================
// CONTADOR GLOBAL DEL SITIO WEB (1 visita por navegador al día)
// =========================================================================
function initGlobalSiteCounter() {
  const STORAGE_KEY = 'yuri_island_global_views';
  const LAST_VISIT_KEY = 'yuri_island_last_visit_date';
  const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD

  let currentGlobalViews = parseInt(localStorage.getItem(STORAGE_KEY) || '1568', 10);
  const lastVisitDate = localStorage.getItem(LAST_VISIT_KEY);

  if (lastVisitDate !== today) {
    currentGlobalViews += 1;
    localStorage.setItem(STORAGE_KEY, currentGlobalViews.toString());
    localStorage.setItem(LAST_VISIT_KEY, today);
  }

  const globalCounterEl = document.getElementById('global-site-views');
  if (globalCounterEl) {
    globalCounterEl.textContent = currentGlobalViews;
  }
}

// =========================================================================
// CONTADORES INDIVIDUALES POR OBRA (Almacenamiento temporal hasta conectar API)
// =========================================================================
function getWorkViews(work) {
  const key = `yuri_island_work_views_${work.id}`;
  const stored = localStorage.getItem(key);
  if (stored !== null) {
    return parseInt(stored, 10);
  }
  localStorage.setItem(key, work.views.toString());
  return work.views;
}

function incrementWorkViews(workId) {
  const key = `yuri_island_work_views_${workId}`;
  const current = parseInt(localStorage.getItem(key) || '0', 10);
  const updated = current + 1;
  localStorage.setItem(key, updated.toString());
  return updated;
}

// =========================================================================
// RENDERIZADO DEL MENÚ DESPLEGABLE "ASOCIADOS" Y VISTA DEL SCAN
// =========================================================================
document.addEventListener('DOMContentLoaded', () => {
  initGlobalSiteCounter();

  // 1. Configurar desplegable de Asociados en el header
  const dropdown = document.getElementById('asociados-dropdown');
  const dropdownTrigger = dropdown?.querySelector('.dropdown-trigger');
  const dropdownMenu = document.getElementById('asociados-menu');

  if (dropdownMenu) {
    dropdownMenu.innerHTML = SCANS_DATA.map(scan => `
      <a href="asociado-detalle.html?scan=${scan.id}" class="dropdown-scan-item">
        <img src="${scan.logo}" alt="${scan.name}" onerror="this.src='https://placehold.co/60x60/4c234d/fff?text=K'" />
        <span>${scan.name}</span>
      </a>
    `).join('');
  }

  dropdownTrigger?.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = dropdown.classList.toggle('open');
    dropdownTrigger.setAttribute('aria-expanded', isOpen);
  });

  document.addEventListener('click', () => {
    dropdown?.classList.remove('open');
    dropdownTrigger?.setAttribute('aria-expanded', 'false');
  });

  // 2. Detectar qué scan mostrar desde la URL (?scan=kanashi-no-scan)
  const params = new URLSearchParams(window.location.search);
  const scanSlug = params.get('scan') || 'kanashi-no-scan';
  const activeScan = SCANS_DATA.find(s => s.id === scanSlug) || SCANS_DATA[0];

  // Cargar cabecera del Scan
  document.title = `${activeScan.name} — Asociados | Yuri Island`;
  document.getElementById('scan-name').textContent = activeScan.name;
  document.getElementById('scan-description').textContent = activeScan.description;
  const logoImg = document.getElementById('scan-logo');
  logoImg.src = activeScan.logo;
  logoImg.alt = activeScan.name;

  // Referencias a filtros y grid
  const worksGrid = document.getElementById('works-grid');
  const searchInput = document.getElementById('search-input');
  const statusFilter = document.getElementById('status-filter');
  const sortFilter = document.getElementById('sort-filter');

  function updateScanStats() {
    const totalWorks = activeScan.works.length;
    const totalViews = activeScan.works.reduce((acc, work) => acc + getWorkViews(work), 0);
    document.getElementById('scan-total-works').textContent = totalWorks;
    document.getElementById('scan-total-views').textContent = totalViews.toLocaleString('es-ES');
  }

  function renderWorks() {
    const query = searchInput.value.toLowerCase().trim();
    const status = statusFilter.value;
    const sortBy = sortFilter.value;

    let filtered = activeScan.works.filter(work => {
      const matchesText =
        work.title.toLowerCase().includes(query) ||
        work.author.toLowerCase().includes(query) ||
        work.genre.toLowerCase().includes(query);
      const matchesStatus = status === 'all' || work.status === status;
      return matchesText && matchesStatus;
    });

    if (sortBy === 'views') {
      filtered.sort((a, b) => getWorkViews(b) - getWorkViews(a));
    } else if (sortBy === 'title') {
      filtered.sort((a, b) => a.title.localeCompare(b.title));
    } else {
      filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    worksGrid.innerHTML = filtered.map(work => {
      const views = getWorkViews(work);
      return `
        <article class="work-card" data-work-id="${work.id}">
          <div class="work-cover-wrapper">
            <span class="work-status-tag">${work.status}</span>
            <img src="${work.cover}" alt="${work.title}" loading="lazy" />
            <div class="work-views-badge" title="Visitas de esta obra">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                <circle cx="12" cy="12" r="3"></circle>
              </svg>
              <span class="work-views-number">${views.toLocaleString('es-ES')}</span>
            </div>
          </div>
          <div class="work-info">
            <h2 class="work-title">${work.title}</h2>
            <p class="work-meta">${work.author} • ${work.genre}</p>
          </div>
        </article>
      `;
    }).join('');

    // Simular incremento de visita individual al hacer clic en una obra
    worksGrid.querySelectorAll('.work-card').forEach(card => {
      card.addEventListener('click', () => {
        const workId = card.dataset.workId;
        const newViews = incrementWorkViews(workId);
        card.querySelector('.work-views-number').textContent = newViews.toLocaleString('es-ES');
        updateScanStats();
      });
    });

    const emptyState = document.getElementById('empty-state');
    const resetFiltersBtn = document.getElementById('reset-filters-btn');
    const worksCountLabel = document.getElementById('works-count-label');

    resetFiltersBtn?.addEventListener('click', () => {
        searchInput.value = '';
        statusFilter.value = 'all';
        sortFilter.value = 'recent';
    renderWorks();
    });
    }

  searchInput.addEventListener('input', renderWorks);
  statusFilter.addEventListener('change', renderWorks);
  sortFilter.addEventListener('change', renderWorks);

  updateScanStats();
  renderWorks();
});