/**
 * Main Application Orchestrator
 * Bootstraps the app, manages state, binds DOM events, and coordinates rendering.
 */

import { fetchJobs } from './api.js';
import { initTheme, toggleTheme } from './darkmode.js';
import { filterJobs } from './filter.js';
import { Pagination } from './pagination.js';

// Application State
let allJobs = [];
let filteredJobs = [];
const activeFilters = {
  search: '',
  location: 'all',
  company: 'all',
  jobType: 'all'
};

const pagination = new Pagination(6);

// DOM Elements Cache
const DOM = {
  jobsGrid: document.getElementById('jobs-grid'),
  resultsCount: document.getElementById('results-count'),
  paginationNav: document.getElementById('pagination-nav'),
  
  // Search
  heroSearchForm: document.getElementById('hero-search-form'),
  heroSearchInput: document.getElementById('hero-search-input'),
  
  // Filter Inputs
  filterLocation: document.getElementById('filter-location'),
  filterCompany: document.getElementById('filter-company'),
  filterJobType: document.getElementById('filter-job-type'),
  resetFiltersBtn: document.getElementById('reset-filters-btn'),
  filtersSidebar: document.querySelector('.filters-sidebar'),
  
  // Nav Toggles
  themeToggle: document.getElementById('theme-toggle'),
  menuToggle: document.getElementById('menu-toggle'),
  mobileDrawer: document.getElementById('mobile-drawer'),
  
  // Core Page Sections
  jobsSection: document.getElementById('jobs-section')
};

// Global Backdrop Overlay
let drawerBackdrop = null;

/**
 * Initialize the Application
 */
document.addEventListener('DOMContentLoaded', async () => {
  // Inject Dynamic Styles for Toast Notifications and Mobile filter badge
  injectToastStyles();
  
  // Initialize dark mode
  initTheme();
  
  // Setup Backdrop & Drawer event listeners
  setupMobileDrawerEvents();
  
  // Setup filter & search change listeners
  setupFilterEvents();
  
  // Bind core UI events (theme, scrolling)
  setupCoreEvents();
  
  // Fetch initial data & load list
  await loadJobPortalData();
});

/**
 * Setup Core Header and Navigation Event Listeners
 */
function setupCoreEvents() {
  // Theme Toggle click
  if (DOM.themeToggle) {
    DOM.themeToggle.addEventListener('click', toggleTheme);
  }

  // Smooth scroll links
  const scrollLinks = document.querySelectorAll('a[href^="#"]');
  scrollLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href');
      if (targetId === '#' || targetId === '#main-content') return; // let skip link work natively
      
      e.preventDefault();
      const targetElement = document.querySelector(targetId);
      
      if (targetElement) {
        // Close mobile drawer if open
        closeMobileMenus();
        
        // Calculate offset header height
        const headerOffset = 72;
        const elementPosition = targetElement.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.scrollY - headerOffset;
        
        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });
      }
    });
  });
}

/**
 * Setup mobile hamburger menu and mobile filters slide-out drawer
 */
function setupMobileDrawerEvents() {
  // Create backdrop overlay
  drawerBackdrop = document.createElement('div');
  drawerBackdrop.className = 'drawer-backdrop';
  document.body.appendChild(drawerBackdrop);

  // Hamburger click
  if (DOM.menuToggle) {
    DOM.menuToggle.addEventListener('click', () => {
      const isExpanded = DOM.menuToggle.getAttribute('aria-expanded') === 'true';
      if (isExpanded) {
        closeMobileMenus();
      } else {
        openMobileMenu();
      }
    });
  }

  // Inject Mobile Filter Trigger Button dynamically inside job listings header
  const listingsHeader = document.querySelector('.listings-header');
  if (listingsHeader) {
    const triggerContainer = document.createElement('div');
    triggerContainer.className = 'mobile-filter-trigger-container';
    triggerContainer.innerHTML = `
      <button type="button" id="mobile-filter-btn" class="btn-filter-toggle" aria-label="Open Filter Options">
        <span class="material-symbols-outlined">filter_list</span>
        <span>Filters</span>
        <span id="active-filter-badge" class="filter-count-badge" style="display: none;">0</span>
      </button>
    `;
    listingsHeader.appendChild(triggerContainer);
    
    // Bind click event to newly created button
    const mobileFilterBtn = document.getElementById('mobile-filter-btn');
    if (mobileFilterBtn) {
      mobileFilterBtn.addEventListener('click', openMobileFilters);
    }
  }

  // Backdrop click closes drawers
  drawerBackdrop.addEventListener('click', closeMobileMenus);

  // Close drawers when resizing viewport to desktop width
  window.addEventListener('resize', () => {
    if (window.innerWidth >= 1024) {
      closeMobileMenus();
    }
  });
}

function openMobileMenu() {
  // Close filters first if open
  if (DOM.filtersSidebar) DOM.filtersSidebar.classList.remove('open');
  
  DOM.menuToggle.setAttribute('aria-expanded', 'true');
  DOM.menuToggle.setAttribute('aria-label', 'Close Navigation Menu');
  if (DOM.mobileDrawer) {
    DOM.mobileDrawer.classList.add('open');
    DOM.mobileDrawer.setAttribute('aria-hidden', 'false');
  }
  drawerBackdrop.classList.add('active');
  document.body.style.overflow = 'hidden'; // Lock background scroll
}

function openMobileFilters() {
  // Close menu first if open
  closeMobileMenus(false); // don't close backdrop
  
  if (DOM.filtersSidebar) {
    DOM.filtersSidebar.classList.add('open');
    DOM.filtersSidebar.setAttribute('aria-hidden', 'false');
  }
  drawerBackdrop.classList.add('active');
  document.body.style.overflow = 'hidden'; // Lock background scroll
}

/**
 * Close both drawers and optionally hide the backdrop
 * @param {boolean} hideBackdrop 
 */
function closeMobileMenus(hideBackdrop = true) {
  if (DOM.menuToggle) {
    DOM.menuToggle.setAttribute('aria-expanded', 'false');
    DOM.menuToggle.setAttribute('aria-label', 'Open Navigation Menu');
  }
  if (DOM.mobileDrawer) {
    DOM.mobileDrawer.classList.remove('open');
    DOM.mobileDrawer.setAttribute('aria-hidden', 'true');
  }
  if (DOM.filtersSidebar) {
    DOM.filtersSidebar.classList.remove('open');
    DOM.filtersSidebar.setAttribute('aria-hidden', 'true');
  }
  
  if (hideBackdrop && drawerBackdrop) {
    drawerBackdrop.classList.remove('active');
    document.body.style.overflow = ''; // Restore scroll
  }
}

/**
 * Setup listeners for search bar and sidebar filters
 */
function setupFilterEvents() {
  // Instant Search - listens on submit & keyup (with subtle debouncing implicit in typing)
  if (DOM.heroSearchForm) {
    DOM.heroSearchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      runSearchAndFilter();
    });
  }

  if (DOM.heroSearchInput) {
    DOM.heroSearchInput.addEventListener('input', () => {
      runSearchAndFilter();
    });
  }

  // Filter Dropdowns
  const selectFilters = [DOM.filterLocation, DOM.filterCompany, DOM.filterJobType];
  selectFilters.forEach(select => {
    if (select) {
      select.addEventListener('change', () => {
        runSearchAndFilter();
      });
    }
  });

  // Clear All button
  if (DOM.resetFiltersBtn) {
    DOM.resetFiltersBtn.addEventListener('click', () => {
      if (DOM.heroSearchInput) DOM.heroSearchInput.value = '';
      if (DOM.filterLocation) DOM.filterLocation.value = 'all';
      if (DOM.filterCompany) DOM.filterCompany.value = 'all';
      if (DOM.filterJobType) DOM.filterJobType.value = 'all';
      
      runSearchAndFilter();
      showToast('All filters cleared', 'info');
    });
  }

  // Pagination navigation event delegation (efficient performance)
  if (DOM.paginationNav) {
    DOM.paginationNav.addEventListener('click', (e) => {
      const btn = e.target.closest('.pagination-btn');
      if (!btn || btn.disabled) return;

      const pageAction = btn.dataset.page;
      let pageChanged = false;

      if (pageAction === 'prev') {
        pageChanged = pagination.prevPage();
      } else if (pageAction === 'next') {
        pageChanged = pagination.nextPage();
      } else {
        const pageNum = parseInt(pageAction, 10);
        pageChanged = pagination.goToPage(pageNum);
      }

      if (pageChanged) {
        renderFilteredView();
        // Scroll back to jobs section header for mobile comfort
        DOM.jobsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }

  // Job apply button delegation
  if (DOM.jobsGrid) {
    DOM.jobsGrid.addEventListener('click', (e) => {
      const applyBtn = e.target.closest('.btn-apply');
      if (!applyBtn) return;
      
      const jobId = applyBtn.dataset.jobId;
      const job = allJobs.find(j => j.id == jobId);
      if (job) {
        applyBtn.disabled = true;
        applyBtn.innerText = 'Applying...';
        
        // Mock application delay
        setTimeout(() => {
          showToast(`Application successfully sent for ${job.title} at ${job.company}!`, 'success');
          applyBtn.innerText = 'Applied ✓';
          applyBtn.style.background = 'var(--success)';
          applyBtn.style.color = '#ffffff';
          applyBtn.style.borderColor = 'transparent';
        }, 1500);
      }
    });
  }
}

/**
 * Retrieves search and select inputs, filters the jobs lists, resets paging, and updates UI
 */
function runSearchAndFilter() {
  activeFilters.search = DOM.heroSearchInput ? DOM.heroSearchInput.value : '';
  activeFilters.location = DOM.filterLocation ? DOM.filterLocation.value : 'all';
  activeFilters.company = DOM.filterCompany ? DOM.filterCompany.value : 'all';
  activeFilters.jobType = DOM.filterJobType ? DOM.filterJobType.value : 'all';

  // Apply filters
  filteredJobs = filterJobs(allJobs, activeFilters);
  
  // Calculate active filter badge count
  updateFilterBadge();
  
  // Reset back to page 1
  pagination.reset();
  pagination.setTotalItems(filteredJobs.length);
  
  // Render
  renderFilteredView();
}

/**
 * Updates the filter badge visible on mobile
 */
function updateFilterBadge() {
  let activeCount = 0;
  if (activeFilters.location !== 'all') activeCount++;
  if (activeFilters.company !== 'all') activeCount++;
  if (activeFilters.jobType !== 'all') activeCount++;
  
  const badge = document.getElementById('active-filter-badge');
  if (badge) {
    if (activeCount > 0) {
      badge.textContent = activeCount;
      badge.style.display = 'flex';
    } else {
      badge.style.display = 'none';
    }
  }
}

/**
 * Primary Async/Await caller to load and parse jobs
 */
async function loadJobPortalData() {
  renderSkeletons();
  try {
    // Artificial load delay to showcase premium shimmer card animation (1.2 seconds)
    await new Promise(resolve => setTimeout(resolve, 1200));
    
    allJobs = await fetchJobs();
    filteredJobs = [...allJobs];
    
    pagination.setTotalItems(filteredJobs.length);
    renderFilteredView();
  } catch (error) {
    renderError(loadJobPortalData);
  }
}

/**
 * Renders currently active paginated slice of filtered jobs
 */
function renderFilteredView() {
  const currentSlice = pagination.getPageItems(filteredJobs);
  
  // 1. Update counter details
  if (DOM.resultsCount) {
    if (filteredJobs.length === 0) {
      DOM.resultsCount.textContent = 'No jobs found';
    } else {
      const start = (pagination.currentPage - 1) * pagination.itemsPerPage + 1;
      const end = Math.min(start + pagination.itemsPerPage - 1, filteredJobs.length);
      DOM.resultsCount.textContent = `Showing ${start}-${end} of ${filteredJobs.length} jobs`;
    }
  }
  
  // 2. Render cards
  if (filteredJobs.length === 0) {
    renderNoResults();
    DOM.paginationNav.innerHTML = '';
  } else {
    DOM.jobsGrid.innerHTML = currentSlice.map(job => createJobCardHTML(job)).join('');
    renderPaginationUI();
  }
}

/**
 * Generate a Job Card element markup
 * @param {Object} job 
 * @returns {string} HTML string
 */
function createJobCardHTML(job) {
  // Skill tags rendering
  const skillBadges = job.skills
    .map(skill => `<span class="skill-badge">${escapeHTML(skill)}</span>`)
    .join('');

  return `
    <article class="job-card" data-id="${job.id}">
      <div class="card-header-flex">
        <div class="company-logo-wrapper">
          <img class="company-logo" src="${job.companyLogo}" alt="${escapeHTML(job.company)} logo" loading="lazy">
        </div>
        <div class="title-meta-wrapper">
          <h3 class="job-title">${escapeHTML(job.title)}</h3>
          <span class="company-name">${escapeHTML(job.company)}</span>
        </div>
      </div>
      
      <ul class="card-meta-list">
        <li class="meta-item">
          <span class="material-symbols-outlined meta-icon">location_on</span>
          <span>${escapeHTML(job.location)}</span>
        </li>
        <li class="meta-item">
          <span class="material-symbols-outlined meta-icon">payments</span>
          <span>${escapeHTML(job.salary)}</span>
        </li>
        <li class="meta-item">
          <span class="material-symbols-outlined meta-icon">work</span>
          <span>${escapeHTML(job.jobType)}</span>
        </li>
        <li class="meta-item">
          <span class="material-symbols-outlined meta-icon">school</span>
          <span>${escapeHTML(job.experienceLevel)}</span>
        </li>
      </ul>
      
      <p class="job-description">${escapeHTML(job.description)}</p>
      
      <div class="skills-tags-container" aria-label="Required Skills">
        ${skillBadges}
      </div>
      
      <button class="btn btn-apply" data-job-id="${job.id}" aria-label="Apply for ${escapeHTML(job.title)} position at ${escapeHTML(job.company)}">
        Apply Now
      </button>
    </article>
  `;
}

/**
 * Render 6 skeletons inside the jobs container
 */
function renderSkeletons() {
  if (!DOM.jobsGrid) return;
  
  const skeletonHTML = `
    <div class="skeleton-card" aria-hidden="true">
      <div class="card-header-flex">
        <div class="skeleton-logo"></div>
        <div class="title-meta-wrapper">
          <div class="skeleton-title"></div>
          <div class="skeleton-subtitle"></div>
        </div>
      </div>
      <div class="skeleton-meta-row">
        <div class="skeleton-meta"></div>
        <div class="skeleton-meta"></div>
        <div class="skeleton-meta"></div>
      </div>
      <div class="skeleton-description">
        <div class="skeleton-line line-1"></div>
        <div class="skeleton-line line-2"></div>
      </div>
      <div class="skeleton-badges">
        <div class="skeleton-badge"></div>
        <div class="skeleton-badge"></div>
        <div class="skeleton-badge"></div>
      </div>
      <div class="skeleton-btn"></div>
    </div>
  `;
  
  DOM.jobsGrid.innerHTML = Array(6).fill(skeletonHTML).join('');
  if (DOM.resultsCount) DOM.resultsCount.textContent = 'Loading listings...';
  if (DOM.paginationNav) DOM.paginationNav.innerHTML = '';
}

/**
 * Render standard error UI components on API fail
 * @param {Function} retryCallback 
 */
function renderError(retryCallback) {
  if (!DOM.jobsGrid) return;
  
  DOM.jobsGrid.innerHTML = `
    <div class="error-card" role="alert">
      <span class="material-symbols-outlined error-icon">error</span>
      <h3 class="error-title">Connection Error</h3>
      <p class="error-message">Unable to load job listings. Please check your internet connection and try again.</p>
      <button id="error-retry-btn" class="btn btn-retry">
        <span class="material-symbols-outlined">refresh</span>
        <span>Retry Loading</span>
      </button>
    </div>
  `;
  
  if (DOM.resultsCount) DOM.resultsCount.textContent = 'Error loading listings';
  if (DOM.paginationNav) DOM.paginationNav.innerHTML = '';

  const retryBtn = document.getElementById('error-retry-btn');
  if (retryBtn) {
    retryBtn.addEventListener('click', () => {
      retryCallback();
    });
  }
}

/**
 * Render empty state when search returns no matching result
 */
function renderNoResults() {
  if (!DOM.jobsGrid) return;
  
  DOM.jobsGrid.innerHTML = `
    <div class="error-card" style="background-color: var(--card-bg); border-color: var(--border-color)">
      <span class="material-symbols-outlined error-icon" style="color: var(--text-muted)">search_off</span>
      <h3 class="error-title">No Jobs Found</h3>
      <p class="error-message">We couldn't find any opportunities matching your criteria. Try loosening your keywords or reset filters.</p>
    </div>
  `;
}

/**
 * Build pagination links dynamically based on total pages
 */
function renderPaginationUI() {
  if (!DOM.paginationNav) return;
  
  const state = pagination.getPaginationState();
  const pageButtons = [];
  
  // Previous button
  pageButtons.push(`
    <button class="pagination-btn pagination-btn-arrow" data-page="prev" ${!state.hasPrev ? 'disabled' : ''} aria-label="Go to Previous Page">
      <span class="material-symbols-outlined pagination-arrow-icon">chevron_left</span>
      <span>Prev</span>
    </button>
  `);
  
  // Page numbers logic (for mobile: render fewer page buttons if total is too large, but since we have 100 users / 6 jobs per page = ~17 pages, let's render a clean slider e.g. current - 1, current, current + 1)
  const total = state.totalPages;
  const current = state.currentPage;
  
  // Let's decide which pages to render
  let startPage = Math.max(1, current - 1);
  let endPage = Math.min(total, current + 1);
  
  // Adjust at boundaries
  if (current === 1) {
    endPage = Math.min(total, 3);
  } else if (current === total) {
    startPage = Math.max(1, total - 2);
  }
  
  // First page block if current is far
  if (startPage > 1) {
    pageButtons.push(`
      <button class="pagination-btn" data-page="1" aria-label="Go to Page 1">1</button>
    `);
    if (startPage > 2) {
      pageButtons.push(`<span style="color: var(--text-muted); display:inline-flex; align-items:flex-end; padding: 0 0.25rem;">...</span>`);
    }
  }

  // Generate middle buttons
  for (let i = startPage; i <= endPage; i++) {
    const isActive = i === current;
    pageButtons.push(`
      <button class="pagination-btn ${isActive ? 'active' : ''}" data-page="${i}" ${isActive ? 'aria-current="page"' : ''} aria-label="Go to Page ${i}">
        ${i}
      </button>
    `);
  }

  // Last page block if current is far
  if (endPage < total) {
    if (endPage < total - 1) {
      pageButtons.push(`<span style="color: var(--text-muted); display:inline-flex; align-items:flex-end; padding: 0 0.25rem;">...</span>`);
    }
    pageButtons.push(`
      <button class="pagination-btn" data-page="${total}" aria-label="Go to Page ${total}">${total}</button>
    `);
  }
  
  // Next button
  pageButtons.push(`
    <button class="pagination-btn pagination-btn-arrow" data-page="next" ${!state.hasNext ? 'disabled' : ''} aria-label="Go to Next Page">
      <span>Next</span>
      <span class="material-symbols-outlined pagination-arrow-icon">chevron_right</span>
    </button>
  `);
  
  DOM.paginationNav.innerHTML = pageButtons.join('');
}

/**
 * Utility: HTML Escape helper to protect from XSS
 * @param {string} str 
 * @returns {string}
 */
function escapeHTML(str) {
  if (!str) return '';
  return str.replace(/[&<>'"]/g, 
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
}

/**
 * Dynamically inject toast stylesheet rules to avoid polluting style.css
 */
function injectToastStyles() {
  const style = document.createElement('style');
  style.textContent = `
    .toast-container {
      position: fixed;
      bottom: 2rem;
      right: 2rem;
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      z-index: 1000;
      max-width: 400px;
    }
    .toast {
      background-color: var(--card-bg);
      color: var(--text-color);
      border-left: 5px solid var(--primary-color);
      padding: 1rem 1.25rem;
      border-radius: var(--border-radius-md);
      box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1);
      display: flex;
      align-items: center;
      gap: 0.75rem;
      transform: translateX(120%);
      opacity: 0;
      transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.4s ease;
      font-size: 0.9rem;
      font-weight: 500;
    }
    [data-theme="dark"] .toast {
      box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.4), 0 8px 10px -6px rgba(0, 0, 0, 0.4);
    }
    .toast.show {
      transform: translateX(0);
      opacity: 1;
    }
    .toast-success {
      border-left-color: var(--success);
    }
    .toast-success .toast-icon {
      color: var(--success);
    }
    .toast-info {
      border-left-color: var(--primary-color);
    }
    .toast-info .toast-icon {
      color: var(--primary-color);
    }
    .toast-icon {
      font-size: 1.35rem;
      flex-shrink: 0;
    }
    
    /* Responsive overrides for toasts on mobile screens */
    @media screen and (max-width: 480px) {
      .toast-container {
        bottom: 1rem;
        right: 1rem;
        left: 1rem;
        max-width: none;
      }
      .toast {
        transform: translateY(120%);
      }
      .toast.show {
        transform: translateY(0);
      }
    }
  `;
  document.head.appendChild(style);
}

/**
 * Toast trigger helper
 * @param {string} message 
 * @param {'success'|'info'} type 
 */
function showToast(message, type = 'success') {
  let toastContainer = document.querySelector('.toast-container');
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.className = 'toast-container';
    document.body.appendChild(toastContainer);
  }
  
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  const icon = type === 'success' ? 'check_circle' : 'info';
  
  toast.innerHTML = `
    <span class="material-symbols-outlined toast-icon">${icon}</span>
    <span class="toast-message">${escapeHTML(message)}</span>
  `;
  
  toastContainer.appendChild(toast);
  
  // Trigger transition
  setTimeout(() => toast.classList.add('show'), 10);
  
  // Timeout auto-close
  setTimeout(() => {
    toast.classList.remove('show');
    toast.addEventListener('transitionend', () => {
      toast.remove();
      // Remove container if empty
      if (toastContainer.childNodes.length === 0) {
        toastContainer.remove();
      }
    });
  }, 4000);
}
