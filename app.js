'use strict';


const state = {
  projects: [],
  filtered: [],
  activeFilter: 'All',
  searchQuery: '',
  viewMode: 'grid', 
};


const $ = id => document.getElementById(id);
const $$ = sel => document.querySelectorAll(sel);

const DOM = {
  projectsGrid:   $('projectsGrid'),
  featuredGrid:   $('featuredGrid'),
  githubGrid:     $('githubGrid'),
  searchInput:    $('searchInput'),
  clearSearch:    $('clearSearch'),
  filterChips:    $('filterChips'),
  resultsInfo:    $('resultsInfo'),
  noResults:      $('noResults'),
  resetBtn:       $('resetBtn'),
  gridView:       $('gridView'),
  listView:       $('listView'),
  fetchGithubBtn: $('fetchGithubBtn'),
  githubUsername: $('githubUsername'),
  lightbox:       $('lightbox'),
  lightboxClose:  $('lightboxClose'),
  lightboxBackdrop:$('lightboxBackdrop'),
  lightboxBody:   $('lightboxBody'),
  navbar:         $('navbar'),
  backTop:        $('backTop'),
  hamburger:      $('hamburger'),
  cursor:         $('cursor'),
  cursorTrail:    $('cursorTrail'),
};


async function loadProjects() {
  try {
    const res = await fetch('projects.json');
    if (!res.ok) throw new Error('Failed to fetch projects.json');
    const data = await res.json();
    state.projects = data;
    state.filtered = [...data];
    renderFeatured();
    renderProjects();
    animateCounters();
  } catch (err) {
    console.error('Project load error:', err);
    DOM.projectsGrid.innerHTML = `
      <div style="grid-column:1/-1;text-align:center;padding:3rem;color:var(--text-muted)">
        <i class="fa-solid fa-triangle-exclamation" style="font-size:2rem;color:var(--accent3);display:block;margin-bottom:.75rem"></i>
        <p>Could not load projects. Make sure <code>projects.json</code> is in the same folder.</p>
      </div>`;
  }
}


function renderFeatured() {
  const featured = state.projects.filter(p => p.featured);
  DOM.featuredGrid.innerHTML = '';
  featured.forEach((p, i) => {
    const card = createCard(p, true);
    card.style.animationDelay = `${i * 0.1}s`;
    DOM.featuredGrid.appendChild(card);
  });
}


function renderProjects() {
  DOM.projectsGrid.innerHTML = '';

  if (state.filtered.length === 0) {
    DOM.noResults.classList.remove('hidden');
    DOM.resultsInfo.textContent = 'No results found.';
    return;
  }

  DOM.noResults.classList.add('hidden');
  DOM.resultsInfo.textContent = `Showing ${state.filtered.length} of ${state.projects.length} project${state.projects.length !== 1 ? 's' : ''}`;

  state.filtered.forEach((p, i) => {
    const card = createCard(p, false);
    card.style.animationDelay = `${i * 0.07}s`;
    DOM.projectsGrid.appendChild(card);
  });

  
  if (state.viewMode === 'list') {
    DOM.projectsGrid.classList.add('list-view');
  } else {
    DOM.projectsGrid.classList.remove('list-view');
  }
}


function createCard(project, isFeatured) {
  const card = document.createElement('div');
  card.className = `project-card${isFeatured ? ' featured-card' : ''}`;
  card.setAttribute('data-id', project.id);

  const techHTML = project.technologies
    .map(t => `<span class="tech-tag">${t}</span>`)
    .join('');

  card.innerHTML = `
    <div class="card-img-wrap">
      <img src="${project.image_url}" alt="${project.title}" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=600&q=80'"/>
      <div class="card-overlay">
        <a href="${project.live_demo_link}" target="_blank" rel="noopener" class="overlay-btn btn-demo" onclick="event.stopPropagation()">
          <i class="fa-solid fa-arrow-up-right-from-square"></i> Live Demo
        </a>
        <a href="${project.github_link}" target="_blank" rel="noopener" class="overlay-btn btn-code" onclick="event.stopPropagation()">
          <i class="fa-brands fa-github"></i> Code
        </a>
      </div>
      ${isFeatured ? '<div class="card-badge featured-badge">⭐ Featured</div>' : `<div class="card-badge">${project.category}</div>`}
    </div>
    <div class="card-body">
      <span class="card-category">${project.category}</span>
      <h3 class="card-title">${project.title}</h3>
      <p class="card-desc">${project.description}</p>
      <div class="tech-stack">${techHTML}</div>
      <div class="card-actions">
        <a href="${project.live_demo_link}" target="_blank" rel="noopener" class="btn-live" onclick="event.stopPropagation()">
          <i class="fa-solid fa-rocket"></i> Live Demo
        </a>
        <a href="${project.github_link}" target="_blank" rel="noopener" class="btn-github" onclick="event.stopPropagation()">
          <i class="fa-brands fa-github"></i> View Code
        </a>
      </div>
      <div class="card-stats">
        <span class="card-stat"><i class="fa-solid fa-star"></i> ${project.stars}</span>
        <span class="card-stat"><i class="fa-solid fa-code-fork"></i> ${project.forks}</span>
        <span class="card-stat"><i class="fa-solid fa-tag"></i> ${project.category}</span>
      </div>
    </div>`;

  
  card.addEventListener('click', e => {
    if (!e.target.closest('a')) openLightbox(project);
  });

  return card;
}


function applyFilters() {
  const q = state.searchQuery.toLowerCase();
  state.filtered = state.projects.filter(p => {
    const matchCat = state.activeFilter === 'All' || p.category === state.activeFilter;
    const matchSearch = !q ||
      p.title.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.technologies.some(t => t.toLowerCase().includes(q));
    return matchCat && matchSearch;
  });
  renderProjects();
}


DOM.searchInput.addEventListener('input', e => {
  state.searchQuery = e.target.value.trim();
  DOM.clearSearch.classList.toggle('visible', state.searchQuery.length > 0);
  applyFilters();
});

DOM.clearSearch.addEventListener('click', () => {
  DOM.searchInput.value = '';
  state.searchQuery = '';
  DOM.clearSearch.classList.remove('visible');
  applyFilters();
});


DOM.filterChips.addEventListener('click', e => {
  const chip = e.target.closest('.chip');
  if (!chip) return;
  $$('.chip').forEach(c => c.classList.remove('active'));
  chip.classList.add('active');
  state.activeFilter = chip.dataset.filter;
  applyFilters();
});


DOM.resetBtn.addEventListener('click', () => {
  state.searchQuery = '';
  state.activeFilter = 'All';
  DOM.searchInput.value = '';
  DOM.clearSearch.classList.remove('visible');
  $$('.chip').forEach(c => c.classList.remove('active'));
  $$('.chip')[0].classList.add('active');
  applyFilters();
});


DOM.gridView.addEventListener('click', () => {
  state.viewMode = 'grid';
  DOM.gridView.classList.add('active');
  DOM.listView.classList.remove('active');
  DOM.projectsGrid.classList.remove('list-view');
});
DOM.listView.addEventListener('click', () => {
  state.viewMode = 'list';
  DOM.listView.classList.add('active');
  DOM.gridView.classList.remove('active');
  DOM.projectsGrid.classList.add('list-view');
});


function openLightbox(project) {
  const techHTML = project.technologies
    .map(t => `<span class="tech-tag">${t}</span>`)
    .join('');

  DOM.lightboxBody.innerHTML = `
    <img class="lb-img" src="${project.image_url}" alt="${project.title}" onerror="this.src='https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=600&q=80'"/>
    <div class="lb-content">
      <div class="lb-category">${project.category}</div>
      <h2 class="lb-title">${project.title}</h2>
      <p class="lb-desc">${project.description}</p>
      <div class="lb-tech-wrap">
        <div class="lb-tech-label">Tech Stack</div>
        <div class="tech-stack">${techHTML}</div>
      </div>
      <div class="lb-actions">
        <a href="${project.live_demo_link}" target="_blank" rel="noopener" class="lb-btn-demo">
          <i class="fa-solid fa-rocket"></i> View Live Demo
        </a>
        <a href="${project.github_link}" target="_blank" rel="noopener" class="lb-btn-code">
          <i class="fa-brands fa-github"></i> Source Code
        </a>
      </div>
    </div>`;

  DOM.lightbox.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  DOM.lightbox.classList.remove('open');
  document.body.style.overflow = '';
}

DOM.lightboxClose.addEventListener('click', closeLightbox);
DOM.lightboxBackdrop.addEventListener('click', closeLightbox);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeLightbox();
});


async function fetchGitHubRepos(username) {
  DOM.fetchGithubBtn.disabled = true;
  DOM.fetchGithubBtn.innerHTML = '<div class="spinner"></div> Fetching…';

  DOM.githubGrid.innerHTML = `
    <div class="github-loader">
      <div class="spinner"></div>
      <span>Fetching repos for <strong>${username}</strong>…</span>
    </div>`;

  try {
    const [reposRes, userRes] = await Promise.all([
      fetch(`https://api.github.com/users/${username}/repos?sort=updated&per_page=12&type=public`),
      fetch(`https://api.github.com/users/${username}`)
    ]);

    if (!reposRes.ok) {
      if (reposRes.status === 404) throw new Error(`User "${username}" not found on GitHub.`);
      if (reposRes.status === 403) throw new Error('GitHub API rate limit exceeded. Try again in a minute.');
      throw new Error(`GitHub API error: ${reposRes.status}`);
    }

    const repos = await reposRes.json();
    const user  = userRes.ok ? await userRes.json() : null;

    renderGitHubRepos(repos, user);
  } catch (err) {
    DOM.githubGrid.innerHTML = `
      <div class="github-error">
        <i class="fa-solid fa-circle-exclamation"></i> ${err.message}
      </div>`;
  } finally {
    DOM.fetchGithubBtn.disabled = false;
    DOM.fetchGithubBtn.innerHTML = '<i class="fa-brands fa-github"></i> Fetch Repos';
  }
}

function renderGitHubRepos(repos, user) {
  if (!repos.length) {
    DOM.githubGrid.innerHTML = `<div class="github-error">No public repos found.</div>`;
    return;
  }

  
  const langColors = {
    JavaScript: '#f1e05a', TypeScript: '#3178c6', Python: '#3572a5',
    HTML: '#e34c26', CSS: '#563d7c', Vue: '#41b883', React: '#61dafb',
    Rust: '#dea584', Go: '#00add8', Java: '#b07219', 'C++': '#f34b7d',
    Ruby: '#701516', Swift: '#fa7343', Kotlin: '#a97bff', Dart: '#00b4ab',
    default: 'var(--accent2)'
  };

  let html = '';

  if (user) {
    html += `
      <div style="grid-column:1/-1;display:flex;align-items:center;gap:1rem;padding:1rem 1.4rem;background:var(--surface);border:1px solid var(--border);border-radius:var(--radius-lg);margin-bottom:.5rem;animation:fadeUp .4s ease both">
        <img src="${user.avatar_url}" alt="${user.login}" style="width:52px;height:52px;border-radius:50%;border:2px solid var(--accent)"/>
        <div>
          <div style="font-family:var(--font-head);font-weight:700;font-size:1.05rem">${user.name || user.login}</div>
          <div style="font-size:.82rem;color:var(--text-muted)">${user.bio || ''}</div>
          <div style="display:flex;gap:1.2rem;margin-top:.3rem;font-size:.78rem;color:var(--text-muted)">
            <span><i class="fa-solid fa-book" style="color:var(--accent)"></i> ${user.public_repos} repos</span>
            <span><i class="fa-solid fa-users" style="color:var(--accent2)"></i> ${user.followers} followers</span>
          </div>
        </div>
        <a href="${user.html_url}" target="_blank" rel="noopener" style="margin-left:auto;background:var(--accent);color:#fff;padding:.5rem 1rem;border-radius:var(--radius);text-decoration:none;font-size:.85rem;font-weight:600">
          <i class="fa-brands fa-github"></i> Profile
        </a>
      </div>`;
  }

  repos.forEach((repo, i) => {
    const langColor = langColors[repo.language] || langColors.default;
    const topics = (repo.topics || []).slice(0, 3);
    const topicsHTML = topics.map(t => `<span class="repo-topic">${t}</span>`).join('');

    html += `
      <a href="${repo.html_url}" target="_blank" rel="noopener" class="github-repo-card" style="animation-delay:${i*0.05}s">
        <div class="repo-name">
          <i class="fa-solid fa-code-branch" style="color:var(--accent);font-size:.8rem"></i>
          ${repo.name}
          ${repo.fork ? '<span style="font-size:.65rem;background:rgba(255,255,255,.08);padding:.15rem .5rem;border-radius:99px;font-weight:400;color:var(--text-muted)">fork</span>' : ''}
        </div>
        <p class="repo-desc">${repo.description || 'No description provided.'}</p>
        ${topicsHTML ? `<div class="repo-topics">${topicsHTML}</div>` : ''}
        <div class="repo-meta">
          ${repo.language ? `<span><span class="lang-dot" style="background:${langColor}"></span>${repo.language}</span>` : ''}
          <span><i class="fa-solid fa-star" style="color:var(--gold)"></i> ${repo.stargazers_count.toLocaleString()}</span>
          <span><i class="fa-solid fa-code-fork"></i> ${repo.forks_count}</span>
          ${repo.license ? `<span><i class="fa-solid fa-scale-balanced"></i> ${repo.license.spdx_id}</span>` : ''}
        </div>
      </a>`;
  });

  DOM.githubGrid.innerHTML = html;
}

DOM.fetchGithubBtn.addEventListener('click', () => {
  const username = DOM.githubUsername.value.trim();
  if (username) fetchGitHubRepos(username);
});

DOM.githubUsername.addEventListener('keydown', e => {
  if (e.key === 'Enter') {
    const username = DOM.githubUsername.value.trim();
    if (username) fetchGitHubRepos(username);
  }
});


function animateCounters() {
  $$('.stat-num').forEach(el => {
    const target = parseInt(el.dataset.target, 10);
    const duration = 1800;
    const start = performance.now();
    function update(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target).toLocaleString();
      if (progress < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
  });
}


const observer = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('visible'); observer.unobserve(e.target); }
  });
}, { threshold: 0.15 });

$$('.reveal').forEach(el => observer.observe(el));


window.addEventListener('scroll', () => {
  DOM.navbar.classList.toggle('scrolled', window.scrollY > 20);
  DOM.backTop.classList.toggle('visible', window.scrollY > 400);
}, { passive: true });

DOM.backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));


DOM.hamburger.addEventListener('click', () => {
  DOM.hamburger.classList.toggle('open');
  document.querySelector('.nav-links').classList.toggle('mobile-open');
});


if (window.matchMedia('(pointer: fine)').matches) {
  let trailX = 0, trailY = 0;

  document.addEventListener('mousemove', e => {
    DOM.cursor.style.left = e.clientX + 'px';
    DOM.cursor.style.top  = e.clientY + 'px';
  });

  function animateTrail() {
    const cursorX = parseFloat(DOM.cursor.style.left) || 0;
    const cursorY = parseFloat(DOM.cursor.style.top)  || 0;
    trailX += (cursorX - trailX) * 0.12;
    trailY += (cursorY - trailY) * 0.12;
    DOM.cursorTrail.style.left = trailX + 'px';
    DOM.cursorTrail.style.top  = trailY + 'px';
    requestAnimationFrame(animateTrail);
  }
  animateTrail();
}


document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
    e.preventDefault();
    DOM.searchInput.focus();
    DOM.searchInput.select();
  }
});


const cardObserver = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.style.opacity = '1';
      e.target.style.transform = 'translateY(0)';
    }
  });
}, { threshold: 0.1 });

function observeCards() {
  $$('.project-card').forEach(card => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(30px)';
    card.style.transition = 'opacity .5s ease, transform .5s ease';
    cardObserver.observe(card);
  });
}


(async function init() {
  await loadProjects();
  observeCards();
  fetchGitHubRepos('KhadijaCodes-hub');
})();