// Helper to compress images on the fly (makes site load instantly)
function getThumb(url, width = 600) {
  if (!url) return "";
  if (url.includes('.svg')) return url; 
  return `https://wsrv.nl/?url=${encodeURIComponent(url)}&w=${width}&q=80&output=webp`;
}

// Shared helpers
function $(sel, scope=document){ return scope.querySelector(sel) }
function $all(sel, scope=document){ return [...scope.querySelectorAll(sel)] }
const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const hasFinePointer = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;

// Smooth scroll that goes through Lenis when it's running (see mountMotion)
function smoothScrollTo(y) {
  if (window.__lenis) window.__lenis.scrollTo(y, { duration: 1.2 });
  else window.scrollTo({ top: y, behavior: 'smooth' });
}

// === Handle Button Emails (Hero & About) ===
// Gmail compose on desktop, the phone's mail app on mobile; optional subject line
function mailHref(subject) {
  const email = window.SITE.brand.email;
  const su = subject ? encodeURIComponent(subject) : '';
  if (/Mobi|Android/i.test(navigator.userAgent)) return `mailto:${email}${su ? `?subject=${su}` : ''}`;
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}${su ? `&su=${su}` : ''}`;
}

function mountAllEmails() {
  if (!window.SITE || !window.SITE.brand) return;
  const email = window.SITE.brand.email;

  // Logic to apply to each button
  const applyLogic = (btn) => {
    if(!btn) return;
    if(/Mobi|Android/i.test(navigator.userAgent)){
      btn.href = `mailto:${email}`
    } else {
      btn.href = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}`
      btn.target = '_blank'
      btn.rel = 'noopener noreferrer'
    }
  };

  // Apply to all buttons
  applyLogic($('#emailBtn'));       // Hero
  applyLogic($('#aboutMailBtn'));   // About
}

function applyNav(){
  const navCenter = $('#navCenter');
  const connectBtn = $('#connectBtn');
  const homeBrand = $('#homeBrand');
  const mmBtn = $('#menuBtn');
  const mobileMenu = $('#mobileMenu');

  // Brand click
  if(homeBrand){
    homeBrand.addEventListener('click', e=>{
      const isHome = window.location.pathname.endsWith("index.html") || window.location.pathname === "/"; 
      if(isHome){
        e.preventDefault();
        smoothScrollTo(0);
      }
    });
  }

  // Smart scroll
  const navbar = $('#navbar');
  let lastScroll = 0, navHidden = false;
  if(navbar) {
    // Only touches the style when the hidden/shown state actually flips
    window.addEventListener('scroll', () => {
      const currentScroll = window.scrollY;
      const hide = window.innerWidth < 768 && currentScroll > lastScroll && currentScroll > 50;
      lastScroll = currentScroll;
      if (hide === navHidden) return;
      navHidden = hide;
      navbar.style.transform = hide ? "translateY(-100%)" : "translateY(0)";
    }, { passive: true });
  }

  const scrollToElement = (el) => {
    let targetEl = el;
    if (el.tagName.toLowerCase() === 'section' || el.tagName.toLowerCase() === 'main') {
      const heading = el.querySelector('h1, h2, h3');
      if (heading) targetEl = heading;
    }
    const isMobile = window.innerWidth < 768;
    const offset = isMobile ? 55 : 85; 
    const y = targetEl.getBoundingClientRect().top + window.scrollY - offset;
    smoothScrollTo(y);
  };

  if(connectBtn){
    connectBtn.addEventListener('click', (e)=> {
      e.preventDefault();
      const contactSec = document.getElementById('contact'); 
      if(contactSec) {
        scrollToElement(contactSec);
      } else {
        window.location.href = "index.html#contact";
      }
    });
  }

  $all('a[href*="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const url = new URL(a.href, window.location.href);
      if (url.pathname === window.location.pathname && url.hash.length > 1) {
        const el = $(url.hash);
        if (el) {
          e.preventDefault();
          scrollToElement(el);
          if (mobileMenu && !mobileMenu.classList.contains('hidden')) {
             mobileMenu.classList.add('hidden');
          }
        }
      }
    });
  });

  // FIXED MOBILE MENU TOGGLE & OUTSIDE CLICK
  if(mmBtn && mobileMenu){
    mmBtn.addEventListener('click', (e) => {
      e.stopPropagation(); // Prevents document click from firing immediately
      mobileMenu.classList.toggle('hidden');
    });

    // Close menu when clicking anywhere else on the screen
    document.addEventListener('click', (e) => {
      if (!mobileMenu.classList.contains('hidden') && !mobileMenu.contains(e.target)) {
        mobileMenu.classList.add('hidden');
      }
    });
  }

  if (window.location.hash) {
    setTimeout(() => {
      const el = $(window.location.hash);
      if (el) scrollToElement(el);
    }, 150);
  }
}

// === Dynamically Build Navigation & Sliding Bracket ===
function mountNavigation() {
  try {
    const navCenter = $('#navCenter');
    const mobileMenu = $('#mobileMenu');
    if (!navCenter || !window.SITE) return; 

    const isHome = window.location.pathname.endsWith("index.html") || window.location.pathname === "/";
    const basePath = isHome ? "" : "index.html";

    // Safely extract data
    const exps = window.SITE.experiences || {};
    const expLinks = [
      { id: 'exp-professional', label: 'Professional Experience', data: exps.professional },
      { id: 'exp-research', label: 'Research Experience', data: exps.research },
      { id: 'exp-teach', label: 'Teaching Experience', data: exps.teach }
    ].filter(x => x.data && x.data.length > 0);

    const pubsItems = (window.SITE.publications && window.SITE.publications.items) || [];
    const pubsOrder = (window.SITE.publications && window.SITE.publications.ordering) || [];
    const pubCounts = {};
    pubsItems.forEach(p => { if(p.type) pubCounts[p.type] = (pubCounts[p.type] || 0) + 1; });
    const pubLinks = pubsOrder.filter(type => pubCounts[type] > 0).map(type => ({
      id: type.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      label: type
    }));

    const achvs = window.SITE.achievements || {};
    const achvLinks = [
      { id: 'fellowships', label: 'Fellowships & Research Grants', data: achvs.fellowships },
      { id: 'awards', label: 'Honors & Awards', data: achvs.awards },
      { id: 'volunteer', label: 'Leadership & Volunteering', data: achvs.volunteering },
      { id: 'licenses', label: 'License & Certifications', data: achvs.licenses },
      { id: 'workshops', label: 'Workshops & Invited Talks', data: achvs.workshops },
      { id: 'prof_services', label: 'Professional Affiliations & Services', data: achvs.prof_services }
    ].filter(x => x.data && x.data.length > 0);

    const aboutLinks = [
      { id: 'about', label: 'About Me' },
      { id: 'blogs', label: 'Blogs & Notes' },
      { id: 'media', label: 'Media Appearances' },
      { id: 'reviews', label: 'Reviews' }
    ];

    // Desktop Dropdown Builder
    const makeDesktopDropdown = (href, label, links, alignRight = false) => {
      if (links.length === 0) return `<a href="${basePath}${href}" class="nav-item-link text-slate-700 py-2 px-3">${label}</a>`;
      const alignClass = alignRight ? "right-0 md:left-auto" : "left-0";
      return `
        <div class="relative group flex items-center h-full">
          <a href="${basePath}${href}" class="nav-item-link text-slate-700 py-2 px-3">${label}</a>
          <div class="absolute ${alignClass} top-full mt-3 hidden group-hover:flex flex-col glass-dropdown rounded-3xl p-5 min-w-[260px] z-[200] gap-4">
            ${links.map(l => `<a href="${basePath}#${l.id}" class="dropdown-item hover-underline w-fit text-sm text-slate-700 font-medium">${l.label}</a>`).join('')}
          </div>
        </div>
      `;
    };

    // Mobile Dropdown Builder
    const makeMobileDropdown = (href, label, links) => {
      if (links.length === 0) return `<a class="hover-underline font-medium text-slate-700" href="${basePath}${href}">${label}</a>`;
      return `
        <div class="group flex flex-col gap-2">
          <a class="hover-underline font-medium text-slate-700 inline-block w-fit" href="${basePath}${href}">${label}</a>
          <div class="hidden group-hover:flex flex-col pl-4 gap-3 border-l-2 border-slate-100 mt-2">
             ${links.map(l => `<a href="${basePath}#${l.id}" class="text-sm text-slate-500 hover:text-black">${l.label}</a>`).join('')}
          </div>
        </div>
      `;
    };

    const staticLinks = `
      <a href="${basePath}#projects" class="nav-item-link text-slate-700 py-2 px-3">Projects</a>
    `;
    
    // Inject HTML
    navCenter.innerHTML = 
      makeDesktopDropdown('#about', 'About', aboutLinks) +
      staticLinks + 
      makeDesktopDropdown('#experience', 'Experiences', expLinks) +
      makeDesktopDropdown('#publications', 'Publications', pubLinks) +
      makeDesktopDropdown('#achievements', 'Prof. Highlights', achvLinks, true);

    // ==========================================
    // SLIDING BRACKET TRACKER LOGIC
    // ==========================================
    navCenter.style.position = 'relative';
    const bracketSlider = document.createElement('div');
    bracketSlider.className = 'nav-bracket-slider';
    bracketSlider.innerHTML = '<div class="bracket-tl"></div><div class="bracket-br"></div>';
    navCenter.appendChild(bracketSlider);
    
    const navItems = Array.from(navCenter.querySelectorAll('.nav-item-link'));
    let activeItem = null;
    let isHoveringNav = false;

    function updateBracket(target) {
        if (!target) {
            bracketSlider.style.opacity = '0';
            navItems.forEach(item => item.classList.remove('is-active-nav'));
            return;
        }
        
        const targetRect = target.getBoundingClientRect();
        const containerRect = navCenter.getBoundingClientRect();
        
        const padX = 16; 
        const padY = 8;
        
        bracketSlider.style.width = `${targetRect.width + padX}px`;
        bracketSlider.style.height = `${targetRect.height + padY}px`;
        bracketSlider.style.left = `${targetRect.left - containerRect.left - (padX / 2)}px`;
        bracketSlider.style.top = `${targetRect.top - containerRect.top - (padY / 2)}px`;
        bracketSlider.style.opacity = '1';

        navItems.forEach(item => item.classList.remove('is-active-nav'));
        target.classList.add('is-active-nav');
    }

    // Hover routing
    navCenter.addEventListener('mouseenter', () => { isHoveringNav = true; });
    navCenter.addEventListener('mouseleave', () => { 
        isHoveringNav = false; 
        updateBracket(activeItem); // Snap back to scroll position or hide
    });

    navItems.forEach(item => {
        item.addEventListener('mouseenter', () => updateBracket(item));
    });

    // Exact Scroll Spy Logic
    // Section offsets are measured once (and again on resize/load), then each scroll is just number compares
    let spyRanges = [], spyLastId, spyFrame = 0;
    function measureSpy() {
        spyRanges = [...document.querySelectorAll('section')].map(sec => ({
            id: sec.getAttribute('id'),
            top: sec.offsetTop - 150, // Offset for navbar
            height: sec.offsetHeight
        }));
        spyLastId = undefined;
    }
    function handleScrollSpy() {
        spyFrame = 0;
        if (!spyRanges.length) measureSpy();
        let currentId = null;
        const scrollY = window.scrollY;
        spyRanges.forEach(r => {
            if (scrollY >= r.top && scrollY < r.top + r.height) currentId = r.id;
        });
        if (currentId === spyLastId) return;
        spyLastId = currentId;

        if (currentId) {
            const matchingNav = navItems.find(nav => nav.getAttribute('href') && nav.getAttribute('href').endsWith(`#${currentId}`));
            if (matchingNav) {
                activeItem = matchingNav;
                if (!isHoveringNav) updateBracket(activeItem);
            } else {
                activeItem = null; // If scrolling through a section NOT in navbar, remove bracket
                if (!isHoveringNav) updateBracket(null);
            }
        } else {
            activeItem = null;
            if (!isHoveringNav) updateBracket(null);
        }
    }
    
    window.addEventListener('scroll', () => { if (!spyFrame) spyFrame = requestAnimationFrame(handleScrollSpy); }, { passive: true });
    let spyResize;
    const remeasureSpy = () => { measureSpy(); handleScrollSpy(); };
    const queueRemeasure = () => { clearTimeout(spyResize); spyResize = setTimeout(remeasureSpy, 150); };
    // Lazy images and late content change section heights without a window resize
    if ('ResizeObserver' in window) new ResizeObserver(queueRemeasure).observe(document.body);
    else window.addEventListener('resize', queueRemeasure, { passive: true });
    window.addEventListener('load', remeasureSpy);
    setTimeout(remeasureSpy, 100); // Run once on load to set initial state

    // Build Mobile menu (Fixed to use Mobile builder)
    if (mobileMenu) {
      let mobileMenuGrid = mobileMenu.querySelector('div');
      if (!mobileMenuGrid) {
        mobileMenu.innerHTML = '<div class="max-w-6xl mx-auto px-4 py-5 grid gap-5"></div>';
        mobileMenuGrid = mobileMenu.querySelector('div');
      }
      mobileMenuGrid.innerHTML = 
        makeMobileDropdown('#about', 'About', aboutLinks) +
        staticLinks.replace(/nav-item-link text-slate-700 py-2 px-3/g, "hover-underline font-medium text-slate-700") + 
        makeMobileDropdown('#experience', 'Experiences', expLinks) +
        makeMobileDropdown('#publications', 'Publications', pubLinks) +
        makeMobileDropdown('#achievements', 'Professional Highlights', achvLinks);
    }
  } catch(e) {
    console.error("Navigation build error:", e);
  }
}

function mountLoading(){
  const screen = $('#loadingScreen');
  if(!screen) return;
  let cameFromSameSite = false;
  try {
    if (document.referrer) {
      const ref = new URL(document.referrer);
      cameFromSameSite = ref.origin === location.origin;
    }
  } catch(e){ cameFromSameSite = false; }
  
  if(cameFromSameSite){
    screen.style.display = 'none';
    return;
  }
  
  let hasHidden = false;
  const hide = () => {
    if (hasHidden) return;
    hasHidden = true;
    screen.style.transition = "opacity 0.4s ease";
    screen.style.opacity = '0';
    setTimeout(()=> screen.style.display='none', 400);
  };
  
  window.addEventListener('load', hide);
  // Fail-safe to remove screen even if external assets take too long
  setTimeout(hide, 800); 
}

function mountHero(){
  if (!window.SITE) return;
  const {name, subtitle, cvDownload} = window.SITE.brand;
  const nameEl = $('#heroName');
  if(nameEl) nameEl.textContent = name;
  const subEl = $('#heroSubtitle');
  if(subEl) subEl.textContent = subtitle;

  // CV Button
  const cvBtn = $('#cvBtn');
  if(cvBtn) {
    cvBtn.href = cvDownload;
    cvBtn.setAttribute('download','Imtiaj-Iqbal-Mahfuj-CV.pdf');
  }

  // Link Button -> Scroll to Blogs
  const linkBtn = $('#linkBtn');
  if(linkBtn){
    linkBtn.addEventListener('click', ()=> {
      const el = document.getElementById('blogs');
      if(el){ el.scrollIntoView({behavior:'smooth'}); }
    });
  }

  // Ticker
  const track = $('#tickerTrack');
  if(track) {
    const itemsHTML = window.SITE.tickerIcons.map(it=> `<span class="inline-flex items-center gap-2 mr-8 text-sm text-slate-600">
      <i${it.icon ? ` data-lucide="${it.icon}"` : ''}></i>${it.name}
    </span>`).join('');
    track.innerHTML = `<div class="ticker-inner">${itemsHTML}</div><div class="ticker-inner">${itemsHTML}</div>`;
    let innerWidth = track.querySelector('.ticker-inner').scrollWidth;
    // Re-measure once fonts/icons settle so the loop seam stays invisible
    window.addEventListener('load', () => { innerWidth = track.querySelector('.ticker-inner').scrollWidth; });
    let pos = 0;
    const isMobile = /Mobi|Android/i.test(navigator.userAgent);
    const baseSpeed = isMobile ? 0.5 : 0.8;
    let speed = baseSpeed, targetSpeed = baseSpeed;

    // Glide to a slow crawl while hovered, so a skill can be read
    track.addEventListener('mouseenter', () => { targetSpeed = baseSpeed * 0.2; });
    track.addEventListener('mouseleave', () => { targetSpeed = baseSpeed; });

    // Skip the per-frame work while the ticker is scrolled out of view
    let tickerVisible = true, tickerRaf = 0;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([en]) => {
        tickerVisible = en.isIntersecting;
        if (tickerVisible && !tickerRaf) tickerRaf = requestAnimationFrame(animateTicker);
      }).observe(track);
    }

    function animateTicker() {
      tickerRaf = 0;
      if (!tickerVisible) return; // the observer restarts it
      speed += (targetSpeed - speed) * 0.08;
      pos -= speed;
      if(pos <= -innerWidth) pos = 0;
      track.style.transform = `translate3d(${pos}px,0,0)`;
      tickerRaf = requestAnimationFrame(animateTicker);
    }
    tickerRaf = requestAnimationFrame(animateTicker);
  }

  // Down button
  const downBtn = $('#downBtn');
  if(downBtn){
    downBtn.addEventListener('click', ()=> {
      const el = document.getElementById('aboutCounters');
      if(el){
        const offset = el.getBoundingClientRect().top + window.scrollY - 80;
        window.scrollTo({top: offset, behavior:'smooth'});
      }
    });
  }
}

// === Featured projects: 3D ring ===
// Cards sit on a cylinder once; each frame only the ring itself turns (one transform) and a
// shade layer dims the cards turning away. Drag, arrows, arrow keys or scrolling turn it.
// It drifts on its own while visible, rests under the cursor, and sleeps when off screen.
function mountFeaturedRing() {
  const stage = $('#ringStage'), ring = $('#ring');
  if (!stage || !ring) return;
  // Every Portfolio or GeoViz project that has a cover image
  const items = (window.SITE.projects || []).filter(p => p.image && (p.tags || []).some(t => t === 'Portfolio' || t === 'GeoViz'));
  if (!items.length) return;
  // A fixed ring of up to 12 cards keeps the circle tight; as a card passes the back
  // (hidden) it is refilled with the next project, so every project comes round.
  const n = Math.min(12, items.length), step = 360 / n, L = items.length;
  ring.innerHTML = '<a class="ring-card" draggable="false"><div class="ring-face"></div></a>'.repeat(n);
  const cards = $all('.ring-card', ring);
  const faces = cards.map(c => c.firstChild);
  const shown = new Array(n).fill(null); // item index each card currently shows
  function fill(i, k) {
    const p = items[k], c = cards[i];
    c.href = `projects.html#${p.id}`;
    c.firstChild.innerHTML = `
      <img src="${getThumb(p.image, 480)}" alt="" loading="lazy" decoding="async" draggable="false">
      <div class="ring-body">
        <div class="ring-title">${p.title}</div>
        <div class="ring-tags">${(p.tags || []).slice(0, 2).map(t => `<span>${t}</span>`).join('')}</div>
      </div>`;
    shown[i] = k;
  }
  const drift = prefersReducedMotion() ? 0 : -0.05; // degrees per frame
  let radius = 0, rot = 0, vel = drift, target = null;
  let dragging = false, moved = 0, lastX = 0, hover = false, visible = false, raf = 0;

  function render() {
    ring.style.transform = `translateZ(${-radius}px) rotateY(${rot.toFixed(2)}deg)`;
    const f = -rot / step; // which project position is at the front
    cards.forEach((c, i) => {
      const pos = i + n * Math.round((f - i) / n); // nearest position this card can hold
      const k = ((pos % L) + L) % L;
      if (shown[i] !== k) fill(i, k);
      const facing = Math.cos((i * step + rot) * Math.PI / 180); // 1 = facing you
      // Cards fade as they turn away and are hidden entirely while facing the back
      faces[i].style.opacity = (1 - (1 - Math.max(0, facing)) * 0.75).toFixed(2);
      const vis = facing > -0.05 ? '' : 'hidden';
      if (c.style.visibility !== vis) c.style.visibility = vis;
      const ti = facing > 0.9 ? 0 : -1;
      if (c.tabIndex !== ti) c.tabIndex = ti;
    });
  }
  function size() {
    const w = Math.min(260, window.innerWidth * 0.42);
    stage.style.setProperty('--cw', `${w}px`);
    stage.style.setProperty('--ch', `${w * 1.2}px`);
    radius = Math.round((w / 2) / Math.tan(Math.PI / n) * 1.15);
    stage.style.perspective = `${radius * 2.2}px`; // same depth look on every screen size
    cards.forEach((c, i) => { c.style.transform = `rotateY(${i * step}deg) translateZ(${radius}px)`; });
    render();
  }
  function tick() {
    raf = 0;
    if (target !== null) {
      rot += (target - rot) * 0.12;
      if (Math.abs(target - rot) < 0.05) { rot = target; target = null; }
    } else if (!dragging) {
      vel += ((hover ? 0 : drift) - vel) * 0.05;
      rot += vel;
    }
    render();
    const settled = target === null && !dragging && Math.abs(vel) < 0.001;
    if (visible && !document.hidden && !settled) raf = requestAnimationFrame(tick);
  }
  const wake = () => { if (!raf && visible) raf = requestAnimationFrame(tick); };

  size();
  let resizeTimer;
  window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(size, 150); });
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) { vel = hover ? 0 : drift; wake(); } }).observe(stage);
  document.addEventListener('visibilitychange', wake);

  const snap = dir => { target = (Math.round(rot / step) + dir) * step; vel = 0; wake(); };
  $('#ringPrev') && $('#ringPrev').addEventListener('click', () => snap(1));
  $('#ringNext') && $('#ringNext').addEventListener('click', () => snap(-1));
  stage.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); snap(1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); snap(-1); }
  });

  // Drag with mouse or touch; vertical swipes still scroll the page (touch-action in styles.css §15)
  stage.addEventListener('pointerdown', e => { dragging = true; moved = 0; lastX = e.clientX; target = null; wake(); });
  window.addEventListener('pointermove', e => {
    if (!dragging) return;
    const dx = e.clientX - lastX; lastX = e.clientX; moved += Math.abs(dx);
    vel = dx * 0.2; rot += vel;
  }, { passive: true });
  const end = () => { if (dragging) { dragging = false; wake(); } };
  window.addEventListener('pointerup', end);
  window.addEventListener('pointercancel', end);
  stage.addEventListener('click', e => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } }, true);
  stage.addEventListener('dragstart', e => e.preventDefault());
  stage.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hover = true; });
  stage.addEventListener('pointerleave', () => { hover = false; wake(); });

  // 3D hover: the card under a mouse tilts toward it (CSS reads --tx / --ty)
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    ring.addEventListener('pointermove', e => {
      const c = e.target.closest('.ring-card');
      if (!c || dragging) return;
      const r = c.getBoundingClientRect();
      c.style.setProperty('--tx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
      c.style.setProperty('--ty', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
    });
    ring.addEventListener('pointerout', e => {
      const c = e.target.closest('.ring-card');
      if (c && !c.contains(e.relatedTarget)) { c.style.removeProperty('--tx'); c.style.removeProperty('--ty'); }
    });
  }

  // Scrolling past turns it a little
  let lastY = window.scrollY;
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (visible) { rot -= (y - lastY) * 0.04; wake(); }
    lastY = y;
  }, { passive: true });
}

function mountAbout(){
  if (!window.SITE) return;
  const {photo} = window.SITE.brand;
  const photoEl = $('#aboutPhoto');
  if(photoEl) {
    // Compressed copy first (the original is ~740 KB); fall back to the original if the CDN fails
    photoEl.onerror = () => { photoEl.onerror = null; photoEl.src = photo; };
    photoEl.src = getThumb(photo, 1000);
  }
  const bioEl = $('#aboutBio');
  if(bioEl) bioEl.innerHTML = window.SITE.about.bio;
  const msgBtn = $('#msgBtn');
  if(msgBtn) msgBtn.addEventListener('click', ()=> window.open(window.SITE.brand.linkedin,'_blank'));

  // Education
  const edu = window.SITE.education;
  const list = $('#eduList');
  if(list) {
    list.innerHTML = edu.map((e,i)=>`
      <div class="card p-4 bg-white rounded-xl border border-slate-200">
        <div class="flex items-start justify-between gap-4">
          <div>
            <div class="font-semibold">${e.title}</div>
            <div class="text-sm text-slate-600">${e.degree}</div>
            <div class="text-xs text-slate-500 mt-1">${e.date}</div>
            <div class="text-xs text-slate-500">${e.location}</div>
            ${e.bullets && e.bullets.length 
              ? `<ul class="list-disc pl-5 mt-2 text-sm text-slate-700">${e.bullets.map(b=>`<li>${b}</li>`).join('')}</ul>` 
              : ''}
          </div>
          <a class="icon-btn border border-slate-200 hover:bg-black hover:text-white hover-smart" href="${e.link}" target="_blank" aria-label="Open ${e.title} website">
            <i data-lucide="arrow-up-right"></i>
          </a>
        </div>
      </div>
    `).join('');
  }
  
  // Research Interests
  const researchWrap = $('#research');
  if (researchWrap) {
    researchWrap.innerHTML = `
      <div class="mb-0">
        <h3 class="text-lg font-semibold mb-2">${window.SITE.research.title}</h3>
        <div class="flex flex-wrap gap-2">
          ${window.SITE.research.items.map(item => `
            <button class="px-3 py-1.5 bg-white border border-slate-200 rounded-xl hover:bg-black hover:text-white hover-smart">
              ${item}
            </button>
          `).join("")}
        </div>
      </div>`;
  }
  
  // Skills
  const skillsWrap = $('#skills');
  if (skillsWrap) {
    skillsWrap.innerHTML = window.SITE.skills.map(group => `
      <div class="mb-0">
        <h3 class="text-lg font-semibold mb-2">${group.title}</h3>
        <div class="flex flex-wrap gap-2">
          ${group.items.map(skill => `
            <button class="px-3 py-1.5 bg-white border border-slate-200 rounded-xl hover:bg-black hover:text-white hover-smart">
              ${skill}
            </button>
          `).join("")}
        </div>
      </div>`).join("");
  }

  // Counters
  const counterWrap = $('#aboutCounters');
  if (counterWrap) {
    counterWrap.innerHTML = window.SITE.counters.map(c => `
      <div class="card p-6 bg-white rounded-xl border border-slate-200 text-center">
        <div class="text-3xl font-bold text-black count-up" data-target="${c.value}">0</div>
        <div class="mt-2 text-slate-600">${c.label}</div>
      </div>
    `).join("");
    initCounters();
  }
}

function initCounters(){
  const counters = document.querySelectorAll('.count-up');
  counters.forEach(counter => {
    const target = +counter.getAttribute('data-target');
    let count = 0;
    const step = Math.ceil(target / 100);
    const update = () => {
      count += step;
      if (count >= target) {
        counter.textContent = target + "+";
      } else {
        counter.textContent = count;
        requestAnimationFrame(update);
      }
    }
    update();
  });
}

function mountProjectsCarousel() {
  const wrap = $('#projectCarousel');
  if (!wrap) return;
  const items = (window.SITE.projects || []).filter(p => p.image);
  const uniqueTags = [...new Set(items.flatMap(p => p.tags))];
  const tagOrder = ["Portfolio", "GIS", "Geospatial Python", "GEE", "ML", "Remote Sensing", "URP", "GeoViz", "Operations Research", "Others"];
  const tags = [
    ...tagOrder.filter(t => uniqueTags.includes(t)),
    ...uniqueTags.filter(t => !tagOrder.includes(t)).sort()
  ];
  const tagWrap = $('#projectTags');
  tagWrap.innerHTML = ''; 
  tagWrap.insertAdjacentHTML('beforeend', `<button data-tag="ALL" class="filter-btn px-3 py-1.5 bg-black text-white border border-slate-200 rounded-xl hover:bg-black hover:text-white hover-smart">All</button>`);
  tags.forEach(t => tagWrap.insertAdjacentHTML('beforeend', `<button data-tag="${t}" class="filter-btn px-3 py-1.5 bg-white border border-slate-200 rounded-xl hover:bg-black hover:text-white hover-smart">${t}</button>`));
  let filtered = items.slice();
  function render() {
    $('#projectTrack').innerHTML = filtered.map(p => `
      <div class="flex-shrink-0">
        <div class="card h-full bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
          <a href="projects.html#${p.id}" target="_blank" class="block">
            <img loading="lazy" decoding="async" src="${getThumb(p.image, 400)}" class="w-full h-48 object-cover" alt="${p.title}">
          </a>
          <div class="p-4 flex flex-col gap-3 grow">
            <div class="font-medium">${p.title}</div>
            <div class="flex flex-wrap gap-2">${p.tags.map(t => `<span class="text-xs px-2 py-0.5 border rounded-full">${t}</span>`).join('')}</div>
            <div class="mt-auto flex gap-2 justify-end">
              ${p.details ? `<a class="px-3 py-1.5 bg-white border rounded-xl hover:bg-black hover:text-white hover-smart" href="${p.details}" target="_blank" rel="noopener noreferrer"><i data-lucide="external-link"></i><span class="sr-only">See more</span></a>` : ''}
              ${p.github ? `<a class="px-3 py-1.5 bg-white border rounded-xl hover:bg-black hover:text-white hover-smart" aria-label="Open project" href="${p.github}" target="_blank" rel="noopener noreferrer"><i data-lucide="monitor"></i></a>` : ''}
            </div>
          </div>
        </div>
      </div>
    `).join('');
    lucide.createIcons();
  }
  render();
  tagWrap.addEventListener('click', e => {
    const b = e.target.closest('button[data-tag]');
    if (!b) return;
    const t = b.dataset.tag;
    filtered = (t === "ALL") ? items.slice() : items.filter(p => (p.tags || []).includes(t));
    render();
    tagWrap.querySelectorAll('button[data-tag]').forEach(btn => {
      btn.classList.remove('bg-black', 'text-white');
      btn.classList.add('bg-white');
    });
    b.classList.remove('bg-white');
    b.classList.add('bg-black', 'text-white');
  });
  const track = $('#projectTrackOuter');
  const prev = $('#projPrev');
  const next = $('#projNext');
  if(prev) prev.addEventListener('click', () => track.scrollBy({ left: -track.clientWidth, behavior: 'smooth' }));
  if(next) next.addEventListener('click', () => track.scrollBy({ left: track.clientWidth, behavior: 'smooth' }));
}

function mountExperience(){
  const list = $('#expList');
  if(!list) return;
  
  const isHome = window.location.pathname.endsWith("index.html") || window.location.pathname === "/";
  const E = window.SITE.experiences;
  if (!E) return;

  const sections = [
    { id: 'exp-professional', title: 'Professional Experience', list: E.professional, icon: 'briefcase' },
    { id: 'exp-research', title: 'Research Experience', list: E.research, icon: 'microscope' },
    { id: 'exp-teach', title: 'Teaching Experience', list: E.teach, icon: 'presentation' }
  ];

  list.innerHTML = sections.map(sec => {
    const items = isHome ? (sec.list || []).slice(0, 8) : (sec.list || []);
    if(items.length === 0) return '';

    return `
      <div class="flex flex-col h-full mb-8" id="${sec.id}">
        <div class="font-bold mb-4 text-xl flex items-center gap-2">
           ${sec.title}
        </div>
        
        <div class="grid gap-3 mb-4">
          ${items.map(x=>`
            <div class="card p-4 bg-white rounded-xl border border-slate-200">
              <div class="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
                <div>
                  <div class="font-semibold">${x.role}</div>
                  <div class="text-sm text-slate-600">${x.org}</div>
                  <div class="text-xs text-slate-500">${x.date} — ${x.location}</div>
                  <ul class="mt-2 list-disc pl-5 text-sm text-slate-700">${x.bullets.map(b=>`<li>${b}</li>`).join('')}</ul>
                </div>
                <div class="flex gap-2 md:self-end">
                  ${x.github ? `<a class="px-3 py-1.5 bg-white border rounded-xl hover:bg-black hover:text-white hover-smart" aria-label="Open document" href="${x.github}"  target="_blank" rel="noopener noreferrer"><i data-lucide="file-text"></i></a>` : ''}
                  ${x.cert ? `<a class="px-3 py-1.5 bg-white border rounded-xl hover:bg-black hover:text-white hover-smart" aria-label="View certificate" href="${x.cert}" target="_blank" rel="noopener noreferrer"><i data-lucide="badge-check"></i></a>` : ''}
                  ${x.details ? `<a class="px-3 py-1.5 bg-white border rounded-xl hover:bg-black hover:text-white hover-smart" aria-label="See more" href="${x.details}" target="_blank" rel="noopener noreferrer"><i data-lucide="external-link"></i></a>` : ''}
                </div>
              </div>
            </div>
          `).join('')}
        </div>
        
        ${isHome ? `
        <div class="mt-2">
           <a href="experience.html#${sec.id}" class="inline-flex items-center gap-2 text-sm font-bold text-black hover:underline decoration-2 underline-offset-4 group">
             See all ${sec.title.toLowerCase()} <i data-lucide="${sec.icon}" class="w-4 h-4 transition-transform group-hover:scale-110"></i>
           </a>
        </div>
        ` : ''}
      </div>
    `
  }).join('');

  if(window.lucide) lucide.createIcons();
}

function mountPublications() {
  const rec = $('#pubRecent');
  if(!rec) return;

  const isHome = window.location.pathname.endsWith("index.html") || window.location.pathname === "/";
  const P = window.SITE.publications;
  if (!P) return;

  const order = P.ordering || [];
  const items = P.items || [];

  const grouped = {};
  items.forEach(item => {
    if (!grouped[item.type]) grouped[item.type] = [];
    grouped[item.type].push(item);
  });

  const typesToRender = [...order];
  Object.keys(grouped).forEach(t => {
    if (!typesToRender.includes(t)) typesToRender.push(t);
  });

  const icons = {
    "Peer-Reviewed Journal Articles": "book-check",
    "Journal Articles": "book-open",
    "Book Chapters": "book",
    "Conference Presentations & Proceedings": "users", // Updated to match your data
    "Manuscripts Under Review": "eye",
    "Manuscripts in Preparation": "file-edit",
    "Reports": "file-text",
    "Posters": "layout-template"
  };

  rec.innerHTML = typesToRender.map(type => {
    let groupItems = grouped[type] || [];
    const totalCount = groupItems.length; // auto count, before the home-page slice

    if (isHome) {
      groupItems = groupItems.slice(0, 6);
    }

    if (groupItems.length === 0) return '';

    const secId = type.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const icon = icons[type] || "library";

    return `
      <div class="flex flex-col h-full mb-8" id="${secId}">
        <div class="font-bold mb-4 text-xl flex items-center gap-2">
           ${type} <span class="text-slate-500 font-semibold">(${totalCount})</span>
        </div>

        <div class="grid gap-3 mb-4">
          ${groupItems.map(p => `
            <div class="card p-4 bg-white rounded-xl border border-slate-200">
              <div class="font-medium mt-1">${p.title}</div>
              <div class="text-xs text-slate-500">${p.date} · ${p.venue}</div>
              <div class="mt-3 flex gap-2 justify-end">
                ${p.cite ? `<a class="px-3 py-1.5 bg-white border rounded-xl hover:bg-black hover:text-white hover-smart" href="${p.cite}" target="_blank">
                  <i data-lucide="quote"></i><span class="sr-only">Cite</span>
                </a>` : ''}
                ${p.cert ? `<a class="px-3 py-1.5 bg-white border rounded-xl hover:bg-black hover:text-white hover-smart" href="${p.cert}" target="_blank">
                  <i data-lucide="badge-check"></i><span class="sr-only">Certificate</span>
                </a>` : ''}
                ${p.details ? `<a class="px-3 py-1.5 bg-white border rounded-xl hover:bg-black hover:text-white hover-smart" href="${p.details}" target="_blank">
                  <i data-lucide="external-link"></i><span class="sr-only">See more</span>
                </a>` : ''}
              </div>
            </div>
          `).join('')}
        </div>

        ${isHome ? `
        <div class="mt-2">
           <a href="publications.html#${secId}" class="inline-flex items-center gap-2 text-sm font-bold text-black hover:underline decoration-2 underline-offset-4 group">
             See all <i data-lucide="${icon}" class="w-4 h-4 transition-transform group-hover:scale-110"></i>
           </a>
        </div>
        ` : ''}
      </div>
    `;
  }).join('');

  if(window.lucide) lucide.createIcons();
}

function mountAchvPreview(){
  const wrap = $('#achvPreview');
  if(!wrap) return;
  const A = window.SITE.achievements;
  if(!A) return;

  const sections = [
    {id:'fellowships', title:'Fellowships & Research Grants', list: A.fellowships, icon:'graduation-cap'},
    {id:'awards', title:'Honors & Awards', list: A.awards, icon:'award'},
    {id:'volunteer', title:'Leadership & Volunteering Experience', list: A.volunteering, icon:'users'},
    {id:'licenses', title:'License & Certifications', list: A.licenses, icon:'shield-check'},
    {id:'workshops', title:'Workshops & Invited Talks', list: A.workshops, icon:'presentation'},
    {id:'prof_services', title:'Professional Affiliations & Services', list: A.prof_services, icon:'briefcase'}
  ];

  wrap.innerHTML = sections.map(sec => {
    const items = (sec.list || []).slice(0, 5);
    if(items.length === 0) return ''; 

    return `
      <div class="flex flex-col h-full mb-8" id="${sec.id}">
        <div class="font-bold mb-4 text-xl flex items-center gap-2">
           ${sec.title}
        </div>
        
        <div class="grid gap-3 mb-4">
          ${items.map(a => `
            <div class="card p-4 bg-white rounded-xl border border-slate-200">
              <div class="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
                
                <div>
                  <div class="text-sm">${a.title}</div>
                  <div class="text-xs text-slate-500">${a.date || ''}</div>
                  ${a.tags?.length ? `<div class="mt-1 flex flex-wrap gap-1">${a.tags.map(t=>`<span class="text-xs px-2 py-0.5 border rounded-full">${t}</span>`).join('')}</div>` : ''}
                </div>
                
                <div class="flex gap-2 md:self-end">
                  ${a.cert ? `<a class="px-3 py-1.5 bg-white border rounded-xl hover:bg-black hover:text-white hover-smart" aria-label="View certificate" href="${a.cert}" target="_blank" rel="noopener noreferrer"><i data-lucide="badge-check"></i></a>` : ''}
                  ${a.link ? `
                  <a class="px-3 py-1.5 bg-white border rounded-xl hover:bg-black hover:text-white hover-smart" aria-label="See more" href="${a.link}" target="_blank">
                    <i data-lucide="external-link"></i>
                  </a>` : ''}
                </div>
              </div>
            </div>
          `).join('')}
        </div>
        
        <div class="mt-2">
           <a href="achievements.html#${sec.id}" class="inline-flex items-center gap-2 text-sm font-bold text-black hover:underline decoration-2 underline-offset-4 group">
             See all <i data-lucide="${sec.icon}" class="w-4 h-4 transition-transform group-hover:scale-110"></i>
           </a>
        </div>
      </div>
    `
  }).join('');

  if(window.lucide) lucide.createIcons();
}

function mountServices() {
  const wrap = document.querySelector("#servicesList");
  if (!wrap) return;
  const hint = hasFinePointer() ? 'Hover to see more' : 'Tap to see more';
  wrap.innerHTML = window.SITE.services.map(s => `
    <div class="flip3d">
      <div class="flip3d-inner" tabindex="0" aria-label="${s.title}. Press Enter to turn the card.">
        <div class="flip3d-face">
          <span class="service-icon"><i data-lucide="${s.icon}"></i></span>
          <h4 class="font-semibold text-lg">${s.title}</h4>
          <span class="flip3d-hint">${hint}</span>
        </div>
        <div class="flip3d-face flip3d-back">
          <h4 class="font-semibold text-lg">${s.title}</h4>
          <p class="service-desc">${s.description}</p>
          <a class="px-4 py-2 bg-black text-white rounded-2xl inline-flex items-center gap-2 hover-smart" href="${mailHref(s.title)}" target="_blank" rel="noopener noreferrer">
            <i data-lucide="mail"></i><span>Ask about this</span>
          </a>
        </div>
      </div>
    </div>
  `).join("");
  if(window.lucide) lucide.createIcons();
}

// === Reviews: minimal 3D flip cards ===
// The front shows who and the stars; hovering (tap or Enter on touch/keyboard) turns the card over to the review.
function starRow(rating) {
  const star = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z"/></svg>';
  const r = Math.max(0, Math.min(5, rating));
  return `<span class="stars" role="img" aria-label="${r} out of 5 stars">`
    + `<span class="stars-empty">${star.repeat(5)}</span>`
    + `<span class="stars-fill" style="width:${r / 5 * 100}%">${star.repeat(5)}</span></span>`;
}

function mountReviews() {
  const wrap = $('#reviewsList');
  const reviews = window.SITE.reviews || [];
  if (!wrap) return;
  if (!reviews.length) { $('#reviews').hidden = true; return; }

  const avg = reviews.reduce((s, r) => s + r.rating, 0) / reviews.length;
  const summary = $('#reviewsSummary');
  if (summary) summary.innerHTML = `${starRow(avg)}<span><b>${avg.toFixed(1)}</b> / 5 from ${reviews.length} review${reviews.length > 1 ? 's' : ''}</span>`;

  const initials = name => name.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
  // Photos are shown at 52px, so fetch a small square crop (centred on the face) instead of the full image.
  // Local files (Assets/...) can only be resized once the site is online; opened from disk they load as-is.
  const avatarSrc = photo => {
    const abs = new URL(photo, location.href);
    if (!/^https?:$/.test(abs.protocol) || photo.includes('.svg')) return photo;
    return `https://wsrv.nl/?url=${encodeURIComponent(abs.href)}&w=160&h=160&fit=cover&a=attention&q=80&output=webp`;
  };
  const avatar = r => r.photo
    ? `<img src="${avatarSrc(r.photo)}" alt="" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='${r.photo}'">`
    : initials(r.name);
  const hint = hasFinePointer() ? 'Hover to read' : 'Tap to read';
  wrap.innerHTML = reviews.map(r => `
    <div class="flip3d">
      <div class="flip3d-inner" tabindex="0" aria-label="Review by ${r.name}. Press Enter to turn the card.">
        <div class="flip3d-face">
          <div class="review-avatar">${avatar(r)}</div>
          <h4 class="text-base font-semibold">${r.name}</h4>
          <p class="review-role">${r.role}</p>
          ${starRow(r.rating)}
          <span class="flip3d-hint">${hint}</span>
        </div>
        <div class="flip3d-face flip3d-back">
          <blockquote class="review-text">“${r.text}”</blockquote>
          <p class="review-by">— ${r.name}${r.date ? `, ${r.date}` : ''}</p>
        </div>
      </div>
    </div>
  `).join('');
}

// === Skills: a 3D sphere of every skill word ===
// Words are spread evenly on a sphere (Fibonacci lattice) and only moved with transform + opacity.
// Runs only while on screen (30 fps on phones); the pointer steers it on desktop.
function mountSkillSphere() {
  const sp = $('#skillSphere');
  if (!sp) return;
  const groups = window.SITE.skills || [];
  const cfg = window.SITE.skillSphere || {};
  const short = cfg.short || {};
  const clean = w => { w = w.replace(/\s*\(.*\)/, '').trim(); return short[w] || w; };
  const highlight = new Set((cfg.highlight || groups.slice(0, 2).flatMap(g => g.items)).map(clean));
  const muted = new Set((cfg.muted || []).map(clean));
  // Shuffle evenly (golden-ratio order) so each kind of skill is spread around the sphere, not bunched
  const words = [...new Set([...(cfg.extra || []), ...groups.flatMap(g => g.items)].map(clean))]
    .map((w, i) => [w, (i * 0.618034) % 1]).sort((a, b) => a[1] - b[1]).map(([w]) => w);
  const tier = w => highlight.has(w) ? 'hot' : muted.has(w) ? 'muted' : '';
  sp.innerHTML = words.map(w => `<span${tier(w) ? ` class="${tier(w)}"` : ''}>${w}</span>`).join('');
  const els = $all('span', sp), n = els.length;
  const fade = els.map(el => el.classList.contains('muted') ? 0.5 : 1); // muted words stay faint
  const pts = els.map((_, i) => {
    const y = 1 - (i / Math.max(1, n - 1)) * 2, r = Math.sqrt(1 - y * y), th = Math.PI * (3 - Math.sqrt(5)) * i;
    return [Math.cos(th) * r, y, Math.sin(th) * r];
  });

  const lowPower = window.innerWidth <= 768 || (navigator.hardwareConcurrency || 8) <= 4;
  const FRAME_MS = lowPower ? 1000 / 30 : 0;
  const BASE = [0.002, 0.003]; // resting spin, radians per frame
  let ax = 0.5, ay = 0.5, tx = BASE[0], ty = BASE[1], visible = false, raf = 0, last = 0, R = 0;

  function place() {
    const cx = Math.cos(ax), sx = Math.sin(ax), cy = Math.cos(ay), sy = Math.sin(ay);
    pts.forEach((p, i) => {
      const [x, y, z] = p;
      const y1 = y * cx - z * sx, z1 = y * sx + z * cx;
      const x2 = x * cy + z1 * sy, z2 = -x * sy + z1 * cy;
      p[0] = x2; p[1] = y1; p[2] = z2;
      // Real depth: the sphere's perspective sizes and orders the words (styles.css §15)
      els[i].style.transform = `translate(-50%, -50%) translate3d(${(x2 * R).toFixed(1)}px, ${(y1 * R).toFixed(1)}px, ${(z2 * R).toFixed(1)}px)`;
      els[i].style.opacity = ((0.2 + (z2 + 1) * 0.4) * fade[i]).toFixed(2);
    });
  }
  const measure = () => { R = sp.clientWidth * (window.innerWidth < 640 ? 0.36 : 0.4); };
  function loop(now) {
    raf = visible && !document.hidden ? requestAnimationFrame(loop) : 0;
    if (now - last < FRAME_MS) return;
    last = now;
    ax += (tx - ax) * 0.05; ay += (ty - ay) * 0.05;
    place();
  }

  measure();
  place(); // first turn spreads the words evenly
  ax = BASE[0]; ay = BASE[1];
  if (prefersReducedMotion()) return;
  window.addEventListener('resize', measure);
  new IntersectionObserver(([en]) => {
    visible = en.isIntersecting;
    // Off screen, its ~50 word layers are skipped, so every other frame on the page composites less.
    // The margin covers words that spill past the sphere's box.
    sp.style.contentVisibility = visible ? '' : 'hidden';
    if (visible && !raf) raf = requestAnimationFrame(loop);
  }, { rootMargin: '150px 0px' }).observe(sp);
  document.addEventListener('visibilitychange', () => { if (visible && !raf && !document.hidden) raf = requestAnimationFrame(loop); });
  if (hasFinePointer()) {
    sp.addEventListener('pointermove', e => {
      const b = sp.getBoundingClientRect();
      ty = ((e.clientX - b.left) / b.width - 0.5) * 0.03;
      tx = -((e.clientY - b.top) / b.height - 0.5) * 0.03;
    });
    sp.addEventListener('pointerleave', () => { tx = BASE[0]; ty = BASE[1]; });
  }
}

// === Flip cards (Services & Reviews) ===
// Mice flip on hover (CSS); touch and keyboard turn a card with tap / Enter.
// Links and buttons on the back still work normally.
function mountFlipCards() {
  document.addEventListener('click', e => {
    if (hasFinePointer() || !(e.target instanceof Element)) return;
    const card = e.target.closest('.flip3d-inner');
    if (card && !e.target.closest('a, button')) card.classList.toggle('is-flipped');
  });
  document.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target instanceof Element && e.target.matches('.flip3d-inner')) {
      e.preventDefault();
      e.target.classList.toggle('is-flipped');
    }
  });
}

// === Contact: glass card; the email opens Gmail on desktop, the mail app on phones ===
function mountContact() {
  const mail = $('#contactMail');
  if (!mail) return;
  mail.href = mailHref();
  if (/^mailto:/.test(mail.href)) { mail.removeAttribute('target'); mail.removeAttribute('rel'); }
}


function mountFooter(){
  const zone = $('#footerLinks');
  if(!zone) return;
  zone.innerHTML = window.SITE.socials.map(s=>`
    <a class="footer-link" href="${s.href}" target="_blank" rel="noopener noreferrer">
      <i data-lucide="${s.icon}"></i><span>${s.label}</span>
    </a>
  `).join('');
  const y = $('#year');
  if(y) y.textContent = new Date().getFullYear();
}

function mountBlogCarousel() {
  const track = $('#blogTrack');
  if (!track) return;

  const items = window.SITE.blogs || [];

  track.innerHTML = items.map(b => `
    <div class="flex-shrink-0 w-80 md:w-96">
      <div class="card h-full bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col hover-smart">
        <a href="${b.link}" target="_blank" class="block relative group">
          <img loading="lazy" decoding="async" src="${getThumb(b.image, 400)}" class="w-full h-48 object-cover transition-transform duration-500 group-hover:scale-105" alt="${b.title}">
        </a>
        <div class="p-5 flex flex-col gap-3 grow">
          <div class="text-xs text-slate-500 font-medium">${b.date}</div>
          <a href="${b.link}" target="_blank" class="font-bold text-lg leading-tight hover:text-slate-600 transition-colors">
            ${b.title}
          </a>
          <div class="flex flex-wrap gap-2 mt-1">
            ${b.tags.map(t => `<a href="blogs.html?tag=${t}" class="text-xs px-2.5 py-1 border border-slate-200 rounded-full text-slate-600 hover:bg-black hover:text-white transition-colors">${t}</a>`).join('')}
          </div>
          <div class="mt-auto pt-4 flex items-center justify-between border-t border-slate-100">
            <span class="text-xs text-slate-400">Read article</span>
            <a class="px-3 py-1.5 bg-white border rounded-xl hover:bg-black hover:text-white hover-smart" aria-label="Read article" href="${b.link}" target="_blank" rel="noopener">
              <i data-lucide="external-link"></i>
            </a>
          </div>
        </div>
      </div>
    </div>
  `).join('');

  lucide.createIcons();

  const outer = $('#blogTrackOuter');
  if(outer){
    $('#blogPrev').addEventListener('click', () => outer.scrollBy({ left: -outer.clientWidth, behavior: 'smooth' }));
    $('#blogNext').addEventListener('click', () => outer.scrollBy({ left: outer.clientWidth, behavior: 'smooth' }));
  }
}

function mountMediaCarousel() {
  const track = $('#mediaTrack');
  if (!track) return;

  const items = window.SITE.media || [];

  track.innerHTML = items.map(m => `
    <div class="flex-shrink-0 w-80 md:w-96">
      <div class="card h-full bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col hover-smart">
        <a href="${m.link}" target="_blank" class="block relative group">
          <img loading="lazy" decoding="async" src="${getThumb(m.image, 400)}" class="w-full h-48 object-cover transition-transform duration-500 group-hover:scale-105" alt="${m.title}">
        </a>
        <div class="p-5 flex flex-col gap-3 grow">
          <div class="text-xs text-slate-500 font-medium">${m.date}</div>
          <a href="${m.link}" target="_blank" class="font-bold text-lg leading-tight hover:text-slate-600 transition-colors">
            ${m.title}
          </a>
          <div class="flex flex-wrap gap-2 mt-1">
            ${(m.tags||[]).map(t => `<span class="text-xs px-2.5 py-1 border border-slate-200 rounded-full text-slate-600">${t}</span>`).join('')}
          </div>
          <div class="mt-auto pt-4 flex items-center justify-between border-t border-slate-100">
            <span class="text-xs text-slate-400">View media</span>
            <a class="px-3 py-1.5 bg-white border rounded-xl hover:bg-black hover:text-white hover-smart" aria-label="View media" href="${m.link}" target="_blank" rel="noopener">
              <i data-lucide="external-link"></i>
            </a>
          </div>
        </div>
      </div>
    </div>
  `).join('');

  if(window.lucide) lucide.createIcons();

  const outer = $('#mediaTrackOuter');
  if(outer){
    $('#mediaPrev').addEventListener('click', () => outer.scrollBy({ left: -outer.clientWidth, behavior: 'smooth' }));
    $('#mediaNext').addEventListener('click', () => outer.scrollBy({ left: outer.clientWidth, behavior: 'smooth' }));
  }
}

function mountBlogsPage() {
  const list = document.getElementById('blogList');
  if (!list) return;

  const params = new URLSearchParams(window.location.search);
  const tagFilter = params.get('tag');

  let items = window.SITE.blogs || [];
  
  const headerDesc = document.querySelector('#blogHeaderDesc');
  if (tagFilter) {
    items = items.filter(b => b.tags.includes(tagFilter));
    if(headerDesc) {
      headerDesc.innerHTML = `Showing articles tagged: <span class="font-bold text-black">#${tagFilter}</span> <a href="blogs.html" class="ml-2 text-sm text-blue-600 hover:underline">(Clear filter)</a>`;
    }
  }

  if(items.length === 0){
    list.innerHTML = `<div class="col-span-full text-center py-20 text-slate-500">No articles found with the tag "${tagFilter}". <br><a href="blogs.html" class="underline mt-2 inline-block">View all</a></div>`;
    return;
  }

  list.innerHTML = items.map(b => `
    <div class="card bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col hover:shadow-lg transition-shadow duration-300">
      <a href="${b.link}" target="_blank" class="block overflow-hidden">
        <img loading="lazy" decoding="async" src="${getThumb(b.image, 400)}" class="w-full h-52 object-cover transition-transform duration-500 hover:scale-105" alt="${b.title}">
      </a>
      <div class="p-6 flex flex-col gap-4 grow">
        <div class="flex items-center justify-between">
           <span class="text-xs font-semibold text-slate-500 uppercase tracking-wider">${b.date}</span>
        </div>
        <a href="${b.link}" target="_blank" class="font-bold text-xl hover:underline decoration-2 underline-offset-4">
          ${b.title}
        </a>
        <div class="flex flex-wrap gap-2">
           ${b.tags.map(t => `<a href="blogs.html?tag=${t}" class="text-xs px-2.5 py-1 border border-slate-200 rounded-full text-slate-600 hover:bg-black hover:text-white transition-colors">${t}</a>`).join('')}
        </div>
        <div class="mt-auto pt-4 flex justify-end">
          <a class="inline-flex items-center gap-2 text-sm font-semibold hover:gap-3 transition-all" href="${b.link}" target="_blank">
            Read more <i data-lucide="arrow-right" class="w-4 h-4"></i>
          </a>
        </div>
      </div>
    </div>
  `).join('');

  lucide.createIcons();
}

// Particle Engine (lightweight): same cyan/magenta network, far less work per frame.
// - Lines are bucketed by opacity and stroked in a few batched paths instead of one stroke() per line
// - Dots are filled in one path per colour
// - Frame rate is capped at 30fps on phones / low-power devices; movement is time-scaled so speed looks the same
// - Nothing animates for visitors who ask for reduced motion
function initDefaultParticles() {
  const canvas = document.createElement('canvas');
  canvas.id = 'magicCanvas';
  document.body.prepend(canvas);
  const ctx = canvas.getContext('2d');

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobileDevice = window.innerWidth <= 768;
  const lowPower = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
  const FRAME_MS = (isMobileDevice || lowPower) ? 1000 / 30 : 0;

  const LINK = 100;                // max link distance between particles
  const LINK_SQ = LINK * LINK;
  const BUCKETS = 4;               // opacity steps for batched line drawing
  const mouse = { x: null, y: null, radius: 120 };
  const MOUSE_SQ = mouse.radius * mouse.radius;
  let particles = [];

  function targetCount() {
    const area = canvas.width * canvas.height;
    if (isMobileDevice) return 14;                       // a light sprinkle on phones
    return Math.round(Math.min(area / 30000, lowPower ? 24 : 40));
  }

  function makeParticle() {
    return {
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      size: Math.random() * 1.5 + 0.5,
      vx: (Math.random() - 0.5) * 0.8,
      vy: (Math.random() - 0.5) * 0.8,
      cyan: Math.random() > 0.5
    };
  }

  function resize() {
    const oldW = canvas.width || 1, oldH = canvas.height || 1;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    // Keep existing particles where they were, proportionally
    particles.forEach(p => { p.x *= canvas.width / oldW; p.y *= canvas.height / oldH; });
    const n = targetCount();
    while (particles.length < n) particles.push(makeParticle());
    particles.length = n;
  }

  if (!isMobileDevice) {
    window.addEventListener('mousemove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
    document.addEventListener('mouseleave', () => { mouse.x = null; mouse.y = null; });
  }

  // Reusable per-bucket segment lists: [x1, y1, x2, y2, ...]
  const linkBuckets = Array.from({ length: BUCKETS }, () => []);
  const mouseBuckets = Array.from({ length: BUCKETS }, () => []);

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    linkBuckets.forEach(b => (b.length = 0));
    mouseBuckets.forEach(b => (b.length = 0));

    const n = particles.length;
    const hasMouse = mouse.x !== null;
    for (let a = 0; a < n; a++) {
      const pa = particles[a];
      for (let b = a + 1; b < n; b++) {
        const pb = particles[b];
        const dx = pa.x - pb.x, dy = pa.y - pb.y;
        if (dx > LINK || dx < -LINK || dy > LINK || dy < -LINK) continue;
        const d2 = dx * dx + dy * dy;
        if (d2 < LINK_SQ) {
          const k = Math.min(BUCKETS - 1, Math.floor((Math.sqrt(d2) / LINK) * BUCKETS));
          linkBuckets[k].push(pa.x, pa.y, pb.x, pb.y);
        }
      }
      if (hasMouse) {
        const mx = pa.x - mouse.x, my = pa.y - mouse.y;
        const m2 = mx * mx + my * my;
        if (m2 < MOUSE_SQ) {
          const k = Math.min(BUCKETS - 1, Math.floor((Math.sqrt(m2) / mouse.radius) * BUCKETS));
          mouseBuckets[k].push(pa.x, pa.y, mouse.x, mouse.y);
        }
      }
    }

    const strokeBuckets = (buckets, rgb, width) => {
      ctx.lineWidth = width;
      for (let k = 0; k < BUCKETS; k++) {
        const segs = buckets[k];
        if (!segs.length) continue;
        ctx.strokeStyle = `rgba(${rgb}, ${1 - (k + 0.5) / BUCKETS})`;
        ctx.beginPath();
        for (let i = 0; i < segs.length; i += 4) {
          ctx.moveTo(segs[i], segs[i + 1]);
          ctx.lineTo(segs[i + 2], segs[i + 3]);
        }
        ctx.stroke();
      }
    };
    strokeBuckets(linkBuckets, '0, 255, 255', 0.5);
    strokeBuckets(mouseBuckets, '255, 0, 255', 1);

    // Dots: one path per colour
    [['#00ffff', true], ['#ff00ff', false]].forEach(([color, cyan]) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      for (const p of particles) {
        if (p.cyan !== cyan) continue;
        ctx.moveTo(p.x + p.size, p.y);
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      }
      ctx.fill();
    });
  }

  function step(dt) {
    const W = canvas.width, H = canvas.height;
    for (const p of particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.x > W || p.x < 0) p.vx = -p.vx;
      if (p.y > H || p.y < 0) p.vy = -p.vy;
    }
  }

  resize();

  if (reduceMotion) {
    draw(); // a still constellation
  } else {
    let last = performance.now();
    function animate(now) {
      requestAnimationFrame(animate);
      const elapsed = now - last;
      if (elapsed < FRAME_MS) return;
      last = now;
      step(Math.min(elapsed / 16.67, 3)); // time-scaled; clamp after tab switches
      draw();
    }
    requestAnimationFrame(animate);
  }

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { resize(); if (reduceMotion) draw(); }, 150);
  });
}



// === Dark Purple Glassmorphism, Video Injection & Theme Configuration ===
function mountMagicMode() {
  const btn = $('#magicBtn');
  if (!btn) return;

  // ==========================================
  // CONFIGURATION: SET DEFAULT THEME FOR NEW VISITORS
  // true = Site loads in Dark Mode initially
  // false = Site loads in Light Mode initially
  // ==========================================
  const DEFAULT_DARK_MODE = false; 

  const params = new URLSearchParams(window.location.search);
  let savedTheme = localStorage.getItem('theme');
  
  if (params.has('theme')) {
    savedTheme = params.get('theme');
  }

  let isMagic = savedTheme !== null ? (savedTheme === 'dark') : DEFAULT_DARK_MODE;

  // Hero visuals are heavy, so they sleep while the hero is off screen or hidden by the other theme
  let heroVisible = true;
  const heroSleepers = [];
  const syncHeroVisuals = () => heroSleepers.forEach(fn => fn());
  const heroSection = document.getElementById('hero');
  if (heroSection && 'IntersectionObserver' in window) {
    new IntersectionObserver(([en]) => { heroVisible = en.isIntersecting; syncHeroVisuals(); }).observe(heroSection);
  }
  document.addEventListener('themechange', syncHeroVisuals);

  function injectVideos() {
    const hero = document.getElementById('hero');
    if (!hero) return; // Safely exit if on a subpage

    // 1. Black Hole Video (only seen in the Space theme, so it isn't downloaded until then)
    if (!document.getElementById('heroBlackhole') && document.body.classList.contains('magic-mode')) {
      const heroVid = document.createElement('video');
      heroVid.id = 'heroBlackhole';
      heroVid.className = 'blackhole-video hero-blackhole';
      heroVid.src = 'https://raw.githubusercontent.com/sanidhyy/space-portfolio/main/public/videos/blackhole.webm';
      heroVid.autoplay = true; heroVid.loop = true; heroVid.muted = true; heroVid.playsInline = true;
      hero.appendChild(heroVid);

      // Only decode the video when it can actually be seen (Space theme + hero on screen)
      heroSleepers.push(() => {
        if (heroVisible && document.body.classList.contains('magic-mode')) heroVid.play().catch(() => {});
        else heroVid.pause();
      });
      syncHeroVisuals();
    }

    // 2. Interactive Globe (skipped on data-saver, very slow networks and low-memory phones, where it would only lag)
    const conn = navigator.connection || {};
    const liteDevice = conn.saveData || /(^|-)2g$/.test(conn.effectiveType || '') || (navigator.deviceMemory || 8) <= 2;
    if (!liteDevice && !document.getElementById('heroGlobe')) {
      const globeDiv = document.createElement('div');
      globeDiv.id = 'heroGlobe';
      globeDiv.className = 'earth-3d'; 
      hero.appendChild(globeDiv);

      // >>> MOBILE PERFORMANCE FIX: Reduce rendered canvas size by 60% on phones
      const isMobile = window.innerWidth <= 768;
      const globeSize = isMobile ? 600 : 1300; 

      const script = document.createElement('script');
      script.src = 'https://unpkg.com/globe.gl@2.46.2/dist/globe.gl.min.js';
      script.async = true; script.defer = true;
      script.onload = async () => {
        const { scaleSequentialSqrt } = await import('https://esm.sh/d3-scale@4.0.2');
        
        // >>> COLOR OPTIONS: Change 'interpolateViridis' below to any of these:
        // interpolateCool, interpolateMagma, interpolatePlasma, interpolateInferno, interpolateYlGnBu
        const {interpolateViridis } = await import('https://esm.sh/d3-scale-chromatic@3.1.0'); 
        
        const colorScale = scaleSequentialSqrt(interpolateViridis);
        const getVal = feat => feat.properties.GDP_MD_EST / Math.max(1e5, feat.properties.POP_EST);

        fetch('https://unpkg.com/globe.gl@2.46.2/example/datasets/ne_110m_admin_0_countries.geojson')
          .then(res => res.json())
          .then(countries => {
            const maxVal = Math.max(...countries.features.map(getVal));
            colorScale.domain([0, maxVal]);

            const world = Globe()(globeDiv)
              .globeImageUrl('https://unpkg.com/three-globe@2.45.6/example/img/earth-night.jpg')
              .backgroundColor('rgba(0,0,0,0)')
              .width(globeSize).height(globeSize) // Applied performance size
              .lineHoverPrecision(0)
              .polygonsData(countries.features.filter(d => d.properties.ISO_A2 !== 'AQ'))
              .polygonAltitude(isMobile ? 0.005 : 0.02) // Lowers 3D pop on mobile for better FPS
              .polygonCapColor(feat => colorScale(getVal(feat)))
              .polygonSideColor(() => 'rgba(0, 100, 0, 0.15)')
              .polygonStrokeColor(() => '#111')
              .polygonLabel(({ properties: d }) => `
                <div style="background: rgba(0,0,0,0.8); padding: 6px 10px; border-radius: 8px; color: white; font-family: sans-serif; font-size: 13px;">
                  <b>${d.ADMIN} (${d.ISO_A2})</b> <br />
                  GDP: <i>${d.GDP_MD_EST}</i> M$<br/>
                  Population: <i>${d.POP_EST}</i>
                </div>
              `)
              // Colour only: animating a country's altitude rebuilt its mesh every frame and made mouse moves stutter
              .onPolygonHover(hoverD => world.polygonCapColor(d => d === hoverD ? '#ffb703' : colorScale(getVal(d))))
              .polygonsTransitionDuration(0);

            // Sharp by default (up to 2x), then the adaptive step below lowers it if this device can't hold ~55 fps
            const maxDpr = Math.min(window.devicePixelRatio || 1, 2);
            let dpr = maxDpr;
            world.renderer().setPixelRatio(dpr);

            // The faint country walls are transparent and double-sided, which makes three.js draw each one twice
            // and re-check its shader every frame (most of the globe's cost). One pass looks the same at 15% opacity.
            const scene = world.scene(), DOUBLE_SIDE = 2;
            scene.onBeforeRender = () => {
              let found = 0;
              scene.traverse(o => o.material && [].concat(o.material).forEach(m => {
                if (m.transparent && m.side === DOUBLE_SIDE) { m.forceSinglePass = true; found++; }
              }));
              if (found) scene.onBeforeRender = () => {}; // all polygons are built in one pass, so once is enough
            };

            world.controls().autoRotate = true;
            world.controls().autoRotateSpeed = 0.5;
            world.controls().enableZoom = false;

            // Stop WebGL rendering while the globe can't be seen (Space theme or scrolled away)
            let globeRunning = true;
            heroSleepers.push(() => {
              const run = heroVisible && !document.body.classList.contains('magic-mode');
              if (run === globeRunning) return;
              globeRunning = run;
              run ? world.resumeAnimation() : world.pauseAnimation();
            });
            syncHeroVisuals();

            // Only phones draw the globe at 30 fps; laptops keep the full display rate (the adaptive step handles slow ones).
            // globe.gl re-reads world._animationCycle every frame; auto-rotate is time-based, so its speed is unchanged.
            if (isMobile) {
              const cycle = world._animationCycle;
              let lastDraw = 0, skipRaf = 0;
              world._animationCycle = t => {
                cancelAnimationFrame(skipRaf); // a resume while a skipped frame is pending must not start a second loop
                if (!globeRunning) return;
                if (t - lastDraw < 1000 / 30) { skipRaf = requestAnimationFrame(world._animationCycle); return; }
                lastDraw = t || performance.now();
                cycle();
              };
            }

            const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0) || (window.innerWidth <= 768);
            if (isTouchDevice) {
              world.enablePointerInteraction(false); // no hover on touch, so skip the per-frame hover ray-casting
              world.controls().enableRotate = false;
              globeDiv.style.pointerEvents = 'none'; 
            } else {
              let mouseX = 0, mouseY = 0;
              document.addEventListener('mousemove', (event) => {
                mouseX = (event.clientX / window.innerWidth) * 2 - 1;
                mouseY = -(event.clientY / window.innerHeight) * 2 + 1;
              }, { passive: true });
              // Tilt is applied inside the globe's own render loop (auto-rotate fires 'change' once per drawn frame),
              // so it can never run out of step with the drawing, and easing is time-based so it feels the same at any fps.
              const sc = world.scene();
              let prev = performance.now();
              world.controls().addEventListener('change', () => {
                const now = performance.now(), ms = Math.min(now - prev, 100);
                prev = now;
                const k = 1 - Math.pow(0.95, ms / 16.67);
                sc.rotation.x += (mouseY * 0.15 - sc.rotation.x) * k;
                sc.rotation.z += (mouseX * 0.15 - sc.rotation.z) * k;
              });
            }

            // Adaptive sharpness: if the last second averaged under ~50 fps, step the pixel ratio down (never below 1)
            let frames = 0, t0 = performance.now();
            const target = isMobile ? 30 : 60;
            let lastTick = t0;
            world.controls().addEventListener('change', () => {
              const n = performance.now(), gap = n - lastTick;
              lastTick = n;
              if (gap > 250) { frames = 0; t0 = n; return; } // woke from sleep / tab switch: not a real slowdown
              if (++frames < 90) return;
              const fps = frames * 1000 / (performance.now() - t0);
              frames = 0; t0 = performance.now();
              if (fps < target * 0.85 && dpr > 1) world.renderer().setPixelRatio(dpr = Math.max(1, dpr - 0.25));
            });
          });
      };
      document.head.appendChild(script);
    }
  }

  // The globe is the heaviest thing on the page, so it waits until everything else has loaded,
  // and until the hero is on screen, so building it never stalls a scroll further down
  let heroReady = false, idle = false;
  if (document.getElementById('hero')) {
    const start = () => { if (heroReady || !idle || !heroVisible) return; heroReady = true; injectVideos(); };
    heroSleepers.push(start);
    const whenIdle = () => {
      const go = () => { idle = true; start(); };
      ('requestIdleCallback' in window) ? requestIdleCallback(go, { timeout: 1500 }) : setTimeout(go, 300);
    };
    document.readyState === 'complete' ? whenIdle() : window.addEventListener('load', whenIdle, { once: true });
  }

  function toggleTheme(forceDark) {
    isMagic = forceDark;
    document.body.classList.toggle('magic-mode', isMagic);

    if (isMagic && heroReady) injectVideos();

    btn.innerHTML = `<i data-lucide="wand-2" class="w-5 h-5"></i>`;
    if (window.lucide) lucide.createIcons();

    localStorage.setItem('theme', isMagic ? 'dark' : 'light');

    // Lets the globe, black hole video and face raster react to the theme
    document.dispatchEvent(new CustomEvent('themechange', { detail: { dark: isMagic } }));
  }

  toggleTheme(isMagic);

  btn.addEventListener('click', (e) => {
    e.preventDefault();
    toggleTheme(!isMagic);
  });
}




// === Liquid Glass: cursor-tracked light, scrolled navbar state & scroll progress ===
// The look itself lives in styles.css (section 8); this only feeds it --mx / --my.
function mountLiquidGlass() {
  const LIQUID_SEL = '.card, a.bg-white, button.bg-white, .icon-btn, a.bg-black, button.bg-black, .footer-link, #navbar > div:first-child';

  // Cursor position, relative to every glass surface under the pointer (button + its card, etc.)
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let lastEvent = null, frame = 0;
    document.addEventListener('pointermove', (e) => {
      lastEvent = e;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        let el = lastEvent.target instanceof Element ? lastEvent.target.closest(LIQUID_SEL) : null;
        while (el) {
          const r = el.getBoundingClientRect();
          el.style.setProperty('--mx', `${lastEvent.clientX - r.left}px`);
          el.style.setProperty('--my', `${lastEvent.clientY - r.top}px`);
          el = el.parentElement ? el.parentElement.closest(LIQUID_SEL) : null;
        }
      });
    }, { passive: true });

    // A transition that is reversed part-way gets shortened by the browser, so a quick hover's
    // ink would vanish in ~0.1s. Nudging the rest scale (0 ↔ .001, invisible) on every leave
    // means unhover is never a "reversal", and the drain always runs its full --liquid-drain.
    const FLOOD_SEL = 'a.bg-white, button.bg-white, .icon-btn, .footer-link';
    document.addEventListener('pointerleave', (e) => {
      const el = e.target;
      if (!(el instanceof Element) || !el.matches(FLOOD_SEL)) return;
      el.style.setProperty('--ink-rest', el.style.getPropertyValue('--ink-rest') === '0.001' ? '0' : '0.001');
    }, { capture: true, passive: true });
  }

  // Thin reading-progress line + denser navbar glass once the page has scrolled
  const navbar = $('#navbar');
  const bar = document.createElement('div');
  bar.id = 'scrollProgress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? Math.min(window.scrollY / max, 1) : 0})`;
      if (navbar) navbar.classList.toggle('is-scrolled', window.scrollY > 24);
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  onScroll();
}

// === Scroll-driven Face Raster (About photo) ===
// The portrait is rendered as a colour-classified raster, like a DEM or land-cover map.
// Scrolling increases the resolution and the number of classes, then a scan line sweeps the real photo in.
// Geo theme uses viridis (the same ramp as the hero globe); Space theme uses a nebula ramp.
function mountFaceRaster() {
  const wrap = $('#faceRaster');
  if (!wrap || !window.SITE) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const RAMPS = {
    geo:   ['#440154', '#482878', '#3e4989', '#31688e', '#26828e', '#1f9e89', '#35b779', '#6ece58', '#b5de2b', '#fde725'],
    space: ['#05020a', '#1e0b3a', '#3b0f70', '#6b21a8', '#9333ea', '#c084fc', '#e879f9', '#67e8f9', '#ecfeff']
  };
  // Raster cell sizes in CSS px, stepped coarse → fine so each "resolution upgrade" reads clearly
  const LEVELS = [36, 28, 20, 14, 9, 5, 2];
  const MAX_CELL = LEVELS[0];
  const MIN_CLASSES = 5, MAX_CLASSES = 20;
  const REVEAL_FROM = 0.68;            // scroll progress at which the photo starts sweeping in

  const canvas = document.createElement('canvas');
  canvas.className = 'face-raster-canvas';
  const scan = document.createElement('div');
  scan.className = 'face-raster-scan';
  const hud = document.createElement('div');
  hud.className = 'face-raster-hud';
  hud.innerHTML = '<span class="face-raster-ramp"></span><span class="face-raster-res"></span>';
  [canvas, scan, hud].forEach(el => el.setAttribute('aria-hidden', 'true'));
  const resEl = hud.querySelector('.face-raster-res');

  const ctx = canvas.getContext('2d');
  const tiny = document.createElement('canvas');                 // one pixel per raster cell
  const tctx = tiny.getContext('2d', { willReadFrequently: true });

  let ready = false, inView = false, W = 0, H = 0, lo = 0, hi = 1, lastKey = '';
  const lutCache = {};

  const isSpace = () => document.body.classList.contains('magic-mode');
  const clamp01 = v => Math.max(0, Math.min(1, v));
  const hexToRgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));

  // Colour table for N classes, sampled evenly along the theme ramp
  function lut(theme, classes) {
    const key = theme + classes;
    if (lutCache[key]) return lutCache[key];
    const stops = RAMPS[theme].map(hexToRgb);
    const out = [];
    for (let k = 0; k < classes; k++) {
      const t = (k / (classes - 1)) * (stops.length - 1);
      const i = Math.min(Math.floor(t), stops.length - 2), f = t - i;
      out.push(stops[i].map((c, j) => Math.round(c + (stops[i + 1][j] - c) * f)));
    }
    return (lutCache[key] = out);
  }

  // Source rectangle matching the <img>'s object-fit: cover crop
  function cropRect() {
    const iw = src.naturalWidth, ih = src.naturalHeight;
    const s = Math.max(W / iw, H / ih);
    const sw = W / s, sh = H / s;
    return [(iw - sw) / 2, (ih - sh) / 2, sw, sh];
  }

  // Contrast-stretch bounds (2nd–98th percentile luminance), measured once
  function calibrate() {
    tiny.width = 48; tiny.height = 48;
    tctx.drawImage(src, 0, 0, 48, 48);
    const d = tctx.getImageData(0, 0, 48, 48).data; // throws if the image is cross-origin tainted
    const lum = [];
    for (let i = 0; i < d.length; i += 4) lum.push((0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255);
    lum.sort((a, b) => a - b);
    lo = lum[Math.floor(lum.length * 0.02)];
    hi = Math.max(lum[Math.floor(lum.length * 0.98)], lo + 0.05);
  }

  function progress() {
    const vh = window.innerHeight;
    if (window.innerWidth >= 768 && wrap.parentElement) {
      // Desktop: the photo is sticky, so measure the About block instead.
      // 0 as it enters, 1 (real photo) about one screen later, while the bio is still being read.
      const g = wrap.parentElement.getBoundingClientRect();
      return clamp01((vh * 0.8 - g.top) / vh);
    }
    const r = wrap.getBoundingClientRect();
    return clamp01((vh - r.top) / (vh * 0.8));
  }

  function render() {
    if (!ready || !W || !H) return;
    const p = progress();
    const e = clamp01(p / REVEAL_FROM);                             // linear over the raster phase
    const level = Math.min(LEVELS.length - 1, Math.floor(e * LEVELS.length));
    const cell = LEVELS[level];
    const classes = Math.round(MIN_CLASSES + (MAX_CLASSES - MIN_CLASSES) * (level / (LEVELS.length - 1)));
    const cols = Math.max(4, Math.round(W / cell));
    const rows = Math.max(4, Math.round(H / cell));
    const theme = isSpace() ? 'space' : 'geo';

    // Only re-classify when the raster actually changes
    const key = `${cols}x${rows}x${classes}${theme}`;
    if (key !== lastKey) {
      lastKey = key;
      tiny.width = cols; tiny.height = rows;
      tctx.drawImage(src, ...cropRect(), 0, 0, cols, rows);
      const img = tctx.getImageData(0, 0, cols, rows);
      const d = img.data, table = lut(theme, classes);
      for (let i = 0; i < d.length; i += 4) {
        const L = clamp01(((0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255 - lo) / (hi - lo));
        const c = table[Math.min(classes - 1, Math.floor(L * classes))];
        d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
      }
      tctx.putImageData(img, 0, 0);

      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(tiny, 0, 0, cols, rows, 0, 0, canvas.width, canvas.height);

      // Faint cell grid while cells are big enough to read as a raster
      if (cell >= 9) {
        const sx = canvas.width / cols, sy = canvas.height / rows;
        ctx.strokeStyle = `rgba(255,255,255,${0.06 + ((cell - 9) / (MAX_CELL - 9)) * 0.16})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let x = 1; x < cols; x++) { ctx.moveTo(Math.round(x * sx) + 0.5, 0); ctx.lineTo(Math.round(x * sx) + 0.5, canvas.height); }
        for (let y = 1; y < rows; y++) { ctx.moveTo(0, Math.round(y * sy) + 0.5); ctx.lineTo(canvas.width, Math.round(y * sy) + 0.5); }
        ctx.stroke();
      }

      resEl.textContent = `${cols} × ${rows}`;
      const ramp = RAMPS[theme];
      hud.style.setProperty('--ramp', `linear-gradient(90deg, ${ramp.join(', ')})`);
    }

    // Photo sweep: clip the raster away from the top, scan line rides the edge
    const reveal = clamp01((p - REVEAL_FROM) / (1 - REVEAL_FROM));
    canvas.style.clipPath = `inset(${(reveal * 100).toFixed(2)}% 0 0 0)`;
    scan.style.transform = `translateY(${reveal * H}px)`;
    scan.style.opacity = reveal > 0 && reveal < 1 ? '1' : '0';
    hud.style.opacity = String(1 - reveal);
  }

  let frame = 0;
  const schedule = () => { if (!frame && inView) frame = requestAnimationFrame(() => { frame = 0; render(); }); };

  function measure() {
    W = wrap.clientWidth; H = wrap.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    lastKey = '';
    render();
  }

  function teardown() {
    [canvas, scan, hud].forEach(el => el.remove());
  }

  // Separate CORS-enabled copy for pixel access; the visible <img> is untouched
  const src = new Image();
  src.crossOrigin = 'anonymous';
  src.decoding = 'async';
  const original = window.SITE.brand.photo;
  src.onload = () => {
    try {
      calibrate();
    } catch (err) {
      // Pixels unreadable (CORS): retry with the original, otherwise just show the normal photo
      if (src.src !== original) src.src = original;
      else teardown();
      return;
    }
    wrap.append(canvas, scan, hud);
    ready = true;
    measure();
  };
  src.onerror = () => {
    if (src.src !== original) src.src = original; // CDN failed: try the original file
    else teardown();
  };
  src.src = getThumb(original, 800);

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([en]) => { inView = en.isIntersecting; if (inView) schedule(); }).observe(wrap);
  } else {
    inView = true;
  }
  if ('ResizeObserver' in window) new ResizeObserver(() => ready && measure()).observe(wrap);
  window.addEventListener('scroll', schedule, { passive: true });
  document.addEventListener('themechange', () => { lastKey = ''; schedule(); });
}

// =====================================================================
// MOTION SYSTEM: 3D hero, tilt cards, magnetic buttons, cursor, drag
// carousels, smooth scroll & scroll choreography. Styles: styles.css §12
// =====================================================================

// Pinned library versions, loaded on demand so every page shares one source of truth
const MOTION_LIBS = {
  gsap: 'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.13.0/gsap.min.js',
  scrollTrigger: 'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.13.0/ScrollTrigger.min.js',
  splitText: 'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.13.0/SplitText.min.js',
  lenis: 'https://cdn.jsdelivr.net/npm/lenis@1.1.13/dist/lenis.min.js'
};

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src; s.async = true;
    s.onload = resolve; s.onerror = reject;
    document.head.appendChild(s);
  });
}

// Delegated hover tracking for the closest element matching `sel` (mouse only).
// Works for cards/buttons rendered later from data.js without re-binding.
function trackPointer(sel, { enter, move, leave }) {
  let current = null;
  const set = (el, e) => {
    if (el === current) return;
    if (current && leave) leave(current);
    current = el;
    if (el && enter) enter(el, e);
  };
  document.addEventListener('pointerover', e => {
    if (e.pointerType !== 'mouse') return;
    set(e.target instanceof Element ? e.target.closest(sel) : null, e);
  });
  document.addEventListener('pointermove', e => { if (current && move) move(current, e); }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => set(null));
}

// === Hero 3D scene ===
// Geo theme: a faint land-cover raster, classified by a sweeping scan line and by the cursor.
// Space theme: a 3D starfield flying toward the black hole.
// The camera follows the mouse, and the hero text/ticker float on parallax layers above it.
function mountHeroScene() {
  const hero = $('#hero');
  if (!hero) return;

  const reduced = prefersReducedMotion();
  const isMobile = window.innerWidth <= 768;
  const lowPower = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
  const FRAME_MS = (isMobile || lowPower) ? 1000 / 30 : 0;

  const canvas = document.createElement('canvas');
  canvas.className = 'hero-scene';
  canvas.setAttribute('aria-hidden', 'true');
  const grid = hero.querySelector('.hero-grid');
  grid ? grid.after(canvas) : hero.prepend(canvas);
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1 : 1.5);
    W = hero.clientWidth; H = hero.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  // Mouse in -1..1, and an eased camera that chases it
  const mouse = { x: 0, y: 0 }, cam = { x: 0, y: 0 };
  const fine = hasFinePointer();
  if (fine) {
    window.addEventListener('pointermove', e => {
      mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
    }, { passive: true });
  }

  // Parallax layers: [element, px shift on x, px shift on y]
  const layers = [
    [hero.querySelector(':scope > .z-10'), 18, 10],
    [hero.querySelector('.hero-bottom'), 8, 5]
  ].filter(l => l[0]);
  let blackhole = null;

  // --- Geo: land-cover raster ---
  // A faint pixel grid. A scan line sweeps across and cells are "classified" into land-cover
  // classes (water, vegetation, cropland, built-up) that slowly fade again; each sweep is a new scene. The cursor acts as a
  // classification lens: cells near it light up and trail off, and the pixel under it is outlined.
  const perm = new Uint8Array(512);
  {
    const p = Array.from({ length: 256 }, (_, i) => i);
    let s = 20231; // fixed seed → the same "landscape" on every visit
    for (let i = 255; i > 0; i--) { s = (s * 16807) % 2147483647; const j = s % (i + 1); [p[i], p[j]] = [p[j], p[i]]; }
    for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
  }
  const fade = v => v * v * v * (v * (v * 6 - 15) + 10);
  const grad = (h, x, y) => ((h & 1) ? -x : x) + ((h & 2) ? -y : y) * ((h & 4) ? 0.5 : 1);
  function perlin(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const X = xi & 255, Y = yi & 255, u = fade(xf), v = fade(yf);
    const a = perm[X] + Y, b = perm[X + 1] + Y;
    const n00 = grad(perm[a], xf, yf), n10 = grad(perm[b], xf - 1, yf);
    const n01 = grad(perm[a + 1], xf, yf - 1), n11 = grad(perm[b + 1], xf - 1, yf - 1);
    const nx0 = n00 + u * (n10 - n00), nx1 = n01 + u * (n11 - n01);
    return nx0 + v * (nx1 - nx0);
  }

  const RC = isMobile ? 22 : 26;                                        // px per raster cell
  const CLASS = ['37,99,235', '22,163,74', '202,138,4', '100,116,139']; // water, vegetation, cropland, built-up
  const SWEEP = 12, DECAY = 6;      // seconds per sweep, seconds a scanned cell stays lit
  const LENS_R = RC * 3.2, LENS_FADE = 2.2; // cursor lens radius (px) and trail (s)
  let rCols = 0, rRows = 0, rDelay = null, rTouched = null, rLens = null;
  const rMaps = new Map(); // sweep number → land-cover classes (only this sweep and the last are kept)
  function buildRaster() {
    rCols = Math.ceil(W / RC); rRows = Math.ceil(H / RC);
    const n = rCols * rRows;
    rDelay = new Float32Array(n); rTouched = new Float32Array(n).fill(-1e9); rLens = new Uint8Array(n);
    for (let k = 0; k < n; k++) rDelay[k] = Math.random() * 0.8;
    rMaps.clear();
  }
  // Every sweep classifies a different "scene": the noise is sampled somewhere new each time
  function classesFor(round) {
    let m = rMaps.get(round);
    if (m) return m;
    m = new Uint8Array(rCols * rRows);
    const ox = round * 23.7, oy = round * -11.3, water = -0.28 + ((round * 0.37) % 1) * 0.16;
    for (let j = 0, k = 0; j < rRows; j++) for (let i = 0; i < rCols; i++, k++) {
      const h = perlin(i * 0.11 + ox, j * 0.11 + oy), v = perlin(i * 0.17 + 40 - oy, j * 0.17 + 40 + ox);
      m[k] = h < water ? 0 : v > 0.12 ? 1 : v < -0.22 ? 3 : 2;
    }
    rMaps.set(round, m);
    for (const key of rMaps.keys()) if (key < round - 1) rMaps.delete(key);
    return m;
  }

  // Pointer position inside the hero (touch drags count too)
  const lens = { x: -1e4, y: -1e4 };
  window.addEventListener('pointermove', e => {
    const r = hero.getBoundingClientRect();
    lens.x = e.clientX - r.left; lens.y = e.clientY - r.top;
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { lens.x = lens.y = -1e4; });

  function drawRaster(t) {
    ctx.clearRect(0, 0, W, H);
    if (!rDelay || rCols !== Math.ceil(W / RC) || rRows !== Math.ceil(H / RC)) buildRaster();
    const span = W + RC * 4, scan = ((t % SWEEP) / SWEEP) * span;
    const round = Math.floor(t / SWEEP), now = classesFor(round), prev = classesFor(round - 1);

    // Mark the cells under the lens as touched now
    const inHero = lens.x > -RC && lens.x < W + RC && lens.y > -RC && lens.y < H + RC;
    if (inHero) {
      const i0 = Math.max(0, Math.floor((lens.x - LENS_R) / RC)), i1 = Math.min(rCols - 1, Math.floor((lens.x + LENS_R) / RC));
      const j0 = Math.max(0, Math.floor((lens.y - LENS_R) / RC)), j1 = Math.min(rRows - 1, Math.floor((lens.y + LENS_R) / RC));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const k = j * rCols + i;
        if (Math.hypot((i + 0.5) * RC - lens.x, (j + 0.5) * RC - lens.y) < LENS_R) { rTouched[k] = t; rLens[k] = now[k]; }
      }
    }

    // Grid
    ctx.strokeStyle = 'rgba(15,23,42,0.045)'; ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 1; i < rCols; i++) { ctx.moveTo(i * RC + 0.5, 0); ctx.lineTo(i * RC + 0.5, H); }
    for (let j = 1; j < rRows; j++) { ctx.moveTo(0, j * RC + 0.5); ctx.lineTo(W, j * RC + 0.5); }
    ctx.stroke();

    // Cells: the brighter of "recently scanned" and "recently under the lens"
    for (let j = 0, k = 0; j < rRows; j++) {
      for (let i = 0; i < rCols; i++, k++) {
        let a = 0, c = 0;
        let since = (scan - i * RC) / span * SWEEP - rDelay[k], cls = now;
        if (since < 0) { since += SWEEP; cls = prev; } // still fading from the previous sweep
        if (since >= 0 && since < DECAY) { a = Math.min(1, since / 0.4) * (1 - since / DECAY) * 0.085; c = cls[k]; }
        const lensAge = t - rTouched[k];
        if (lensAge < LENS_FADE) { const la = (1 - lensAge / LENS_FADE) * 0.16; if (la > a) { a = la; c = rLens[k]; } }
        if (a < 0.004) continue;
        ctx.fillStyle = `rgba(${CLASS[c]},${a.toFixed(3)})`;
        ctx.fillRect(i * RC + 1, j * RC + 1, RC - 1, RC - 1);
      }
    }

    // Scan line
    ctx.strokeStyle = 'rgba(15,23,42,0.14)';
    ctx.beginPath(); ctx.moveTo(scan + 0.5, 0); ctx.lineTo(scan + 0.5, H); ctx.stroke();

    // Pixel under the cursor, outlined like a GIS identify tool
    if (inHero && fine) {
      const ci = Math.floor(lens.x / RC), cj = Math.floor(lens.y / RC);
      if (ci >= 0 && cj >= 0 && ci < rCols && cj < rRows) {
        ctx.strokeStyle = `rgba(${CLASS[now[cj * rCols + ci]]},0.55)`;
        ctx.strokeRect(ci * RC + 1.5, cj * RC + 1.5, RC - 2, RC - 2);
      }
    }
  }

  // --- Space: starfield ---
  const STAR_COUNT = isMobile ? 160 : (lowPower ? 260 : 420);
  const DEPTH = 4;
  const STAR_COLORS = ['#ffffff', '#d8b4fe', '#67e8f9'];
  const stars = Array.from({ length: STAR_COUNT }, () => ({
    x: (Math.random() - 0.5) * 3, y: (Math.random() - 0.5) * 2,
    z: Math.random() * DEPTH + 0.1,
    c: Math.random() < 0.6 ? 0 : (Math.random() < 0.6 ? 1 : 2)
  }));

  function drawStars(dt) {
    const f = Math.max(W, H) * 0.45;
    const cx = W / 2 - cam.x * W * 0.04, cy = H * 0.62 - cam.y * H * 0.04;
    for (const s of stars) {
      s.z -= 0.004 * dt;
      if (s.z < 0.1) { s.z = DEPTH; s.x = (Math.random() - 0.5) * 3; s.y = (Math.random() - 0.5) * 2; }
    }
    for (let c = 0; c < STAR_COLORS.length; c++) {
      ctx.fillStyle = STAR_COLORS[c];
      for (const s of stars) {
        if (s.c !== c) continue;
        const sx = cx + ((s.x - cam.x * 0.35) / s.z) * f;
        const sy = cy + ((s.y - cam.y * 0.2) / s.z) * f;
        if (sx < -4 || sx > W + 4 || sy < -4 || sy > H + 4) continue;
        const near = 1 - s.z / DEPTH;
        const size = 0.5 + near * 2.2;
        ctx.globalAlpha = Math.min(1, 0.15 + near * 1.1);
        ctx.fillRect(sx, sy, size, size);
      }
    }
    ctx.globalAlpha = 1;
  }

  function applyParallax() {
    layers.forEach(([el, dx, dy]) => { el.style.translate = `${(-cam.x * dx).toFixed(2)}px ${(-cam.y * dy).toFixed(2)}px`; });
    blackhole = blackhole || document.getElementById('heroBlackhole');
    if (blackhole) blackhole.style.translate = `${(cam.x * 26).toFixed(2)}px ${(cam.y * 14).toFixed(2)}px`;
  }

  function frame(t, dt) {
    if (document.body.classList.contains('magic-mode')) { ctx.clearRect(0, 0, W, H); drawStars(dt); }
    else drawRaster(t / 1000);
  }

  resize();
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { resize(); if (reduced) frame(0, 0); }, 150);
  });

  if (reduced) {
    frame(0, 0); // a still scene
    document.addEventListener('themechange', () => frame(0, 0));
    return;
  }

  // Only animate while the hero is on screen
  let visible = true, last = performance.now(), raf = 0, drawAcc = 1e3;
  const loop = now => {
    raf = visible ? requestAnimationFrame(loop) : 0;
    const elapsed = now - last;
    last = now;
    const dt = Math.min(elapsed / 16.67, 3);
    // Mouse parallax is a few style writes, so it follows the display rate (30 fps steps look like stutter).
    // Only the canvas drawing is throttled: the raster is calm and never needs more than 30 fps.
    cam.x += ((fine ? mouse.x : Math.sin(now * 0.0002) * 0.35) - cam.x) * Math.min(0.05 * dt, 1);
    cam.y += ((fine ? mouse.y : Math.cos(now * 0.00015) * 0.2) - cam.y) * Math.min(0.05 * dt, 1);
    if (fine) applyParallax();
    drawAcc += elapsed;
    const minMs = document.body.classList.contains('magic-mode') ? FRAME_MS : Math.max(FRAME_MS, 1000 / 30);
    if (drawAcc < minMs - 2) return; // -2ms: don't skip a draw because a frame came in slightly early
    frame(now, Math.min(drawAcc / 16.67, 3));
    drawAcc = 0;
  };
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); }
    }).observe(hero);
  }
  raf = requestAnimationFrame(loop);
}

// === 3D tilt cards ===
// Each glass card leans toward the cursor. Wide cards tilt less so the edges don't swing too far.
function mountTilt() {
  if (!hasFinePointer() || prefersReducedMotion()) return;
  let target = null, lastE = null, raf = 0;
  const apply = () => {
    raf = 0;
    if (!target || !lastE) return;
    const r = target.getBoundingClientRect();
    const nx = (lastE.clientX - r.left) / r.width - 0.5;
    const ny = (lastE.clientY - r.top) / r.height - 0.5;
    const max = Math.max(2, Math.min(8, 1600 / r.width)); // degrees
    target.style.transform =
      `perspective(1000px) rotateX(${(-ny * max).toFixed(2)}deg) rotateY(${(nx * max).toFixed(2)}deg) translateY(-4px) scale(1.012)`;
  };
  trackPointer('.card', {
    enter: (el, e) => { target = el; lastE = e; el.classList.add('is-tilting'); },
    move: (el, e) => { lastE = e; if (!raf) raf = requestAnimationFrame(apply); },
    leave: el => {
      el.classList.remove('is-tilting');
      el.style.transform = '';
      if (target === el) target = null;
    }
  });
}

// === Magnetic buttons ===
// Key buttons lean toward the cursor and spring back. Uses the `translate` property
// so it never fights the existing hover `transform: scale(...)` rules.
function mountMagnetic() {
  if (!hasFinePointer() || prefersReducedMotion()) return;
  const SEL = '#cvBtn, #emailBtn, #businessBtn, #connectBtn, #magicBtn, #msgBtn, #aboutMailBtn, #homeBrand, .icon-btn, .footer-link';
  const STRENGTH = 0.3;
  const springs = new Map(); // element → { x, y, tx, ty }
  let raf = 0;

  const tick = () => {
    raf = 0;
    let moving = false;
    springs.forEach((s, el) => {
      s.x += (s.tx - s.x) * 0.2;
      s.y += (s.ty - s.y) * 0.2;
      if (Math.abs(s.tx - s.x) < 0.05 && Math.abs(s.ty - s.y) < 0.05) {
        s.x = s.tx; s.y = s.ty;
        if (!s.tx && !s.ty) { el.style.translate = ''; springs.delete(el); return; }
      } else {
        moving = true;
      }
      el.style.translate = `${s.x.toFixed(2)}px ${s.y.toFixed(2)}px`;
    });
    if (moving) raf = requestAnimationFrame(tick);
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };

  trackPointer(SEL, {
    move: (el, e) => {
      const r = el.getBoundingClientRect();
      const s = springs.get(el) || { x: 0, y: 0, tx: 0, ty: 0 };
      s.tx = (e.clientX - (r.left + r.width / 2)) * STRENGTH;
      s.ty = (e.clientY - (r.top + r.height / 2)) * STRENGTH;
      springs.set(el, s);
      kick();
    },
    leave: el => {
      const s = springs.get(el);
      if (s) { s.tx = 0; s.ty = 0; kick(); }
    }
  });
}

// === Inverted cursor ===
// A white circle with mix-blend-mode: difference replaces the pointer, so everything under it
// shows in inverted colours. It grows over links and buttons and shrinks on click.
// Desktop mouse only (touch screens keep their normal behaviour). Styles: styles.css §16.
function mountCursor() {
  if (!hasFinePointer() || prefersReducedMotion()) return;
  const dot = document.createElement('div');
  dot.className = 'cursor-invert';
  dot.setAttribute('aria-hidden', 'true');
  document.body.appendChild(dot);
  document.documentElement.classList.add('has-cursor-invert');

  const INTERACTIVE = 'a, button, [role="button"], input, select, textarea, label, .flip3d-inner, .ring-card';
  let px = -100, py = -100, x = -100, y = -100, raf = 0;
  const tick = () => {
    x += (px - x) * 0.35; y += (py - y) * 0.35;
    dot.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    raf = (Math.abs(px - x) + Math.abs(py - y) > 0.1) ? requestAnimationFrame(tick) : 0;
  };
  window.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    if (x < -50) { x = e.clientX; y = e.clientY; } // first move: appear under the pointer
    px = e.clientX; py = e.clientY;
    dot.classList.add('is-visible');
    if (!raf) raf = requestAnimationFrame(tick);
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => dot.classList.remove('is-visible'));
  document.addEventListener('pointerover', e => {
    dot.classList.toggle('is-hover', !!(e.target instanceof Element && e.target.closest(INTERACTIVE)));
  });
  window.addEventListener('pointerdown', () => dot.classList.add('is-down'));
  window.addEventListener('pointerup', () => dot.classList.remove('is-down'));
}

// === Drag-to-scroll carousels (desktop mouse) ===
// Clicks still work; a drag of more than a few pixels cancels the click that follows it.
function mountDragScroll() {
  if (!hasFinePointer()) return;
  $all('#projectTrackOuter, #blogTrackOuter, #mediaTrackOuter').forEach(track => {
    let down = false, moved = false, startX = 0, startScroll = 0;
    track.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      down = true; moved = false;
      startX = e.clientX; startScroll = track.scrollLeft;
    });
    window.addEventListener('pointermove', e => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (!moved && Math.abs(dx) > 6) { moved = true; track.classList.add('is-dragging'); }
      if (moved) track.scrollLeft = startScroll - dx;
    }, { passive: true });
    window.addEventListener('pointerup', () => {
      if (!down) return;
      down = false;
      track.classList.remove('is-dragging'); // scroll-snap settles the cards again
    });
    track.addEventListener('click', e => {
      if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; }
    }, true);
    track.addEventListener('dragstart', e => e.preventDefault());
  });
}

// === Scroll choreography (GSAP + ScrollTrigger + SplitText) & smooth scroll (Lenis) ===
async function mountMotion() {
  if (prefersReducedMotion()) return;

  // Lenis only drives desktop wheel scrolling, so touch devices skip the download
  await Promise.allSettled([loadScript(MOTION_LIBS.gsap), ...(hasFinePointer() ? [loadScript(MOTION_LIBS.lenis)] : [])]);
  if (!window.gsap) return; // CDN unavailable: the CSS/IntersectionObserver effects still run
  await Promise.allSettled([loadScript(MOTION_LIBS.scrollTrigger), loadScript(MOTION_LIBS.splitText)]);
  if (!window.ScrollTrigger) return;
  const hasSplit = !!window.SplitText;
  gsap.registerPlugin(ScrollTrigger, ...(hasSplit ? [SplitText] : []));

  // Smooth, weighted wheel scrolling on desktop (touch keeps native scrolling)
  if (window.Lenis && hasFinePointer()) {
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    window.__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(time => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  // Hero intro: letters of the name flip up in 3D after the loading screen.
  // Skipped if the libraries arrived late, so a visible hero never blinks out.
  const heroName = $('#heroName');
  if (heroName && hasSplit && performance.now() < 3500) {
    const split = SplitText.create(heroName, { type: 'chars', charsClass: 'char' });
    // Buttons/cards have CSS transform transitions that would smear GSAP's per-frame updates
    const pauseCss = targets => targets.forEach(el => { el.style.transition = 'none'; });
    const resumeCss = targets => targets.forEach(el => { el.style.transition = ''; });
    const cssSafe = { onStart() { pauseCss(this.targets()); }, onComplete() { resumeCss(this.targets()); } };
    const tl = gsap.timeline({ delay: Math.max(0, 1.1 - performance.now() / 1000) });
    tl.from(split.chars, {
      yPercent: 90, rotateX: -85, opacity: 0, transformPerspective: 600,
      duration: 1.1, ease: 'expo.out', stagger: 0.028
    })
      .from('#heroSubtitle', { y: 18, opacity: 0, duration: 0.9, ease: 'expo.out' }, '-=0.8')
      .from('#hero .mt-8 > *', { ...cssSafe, y: 16, opacity: 0, scale: 0.9, duration: 0.8, ease: 'back.out(2)', stagger: 0.08, clearProps: 'transform,opacity' }, '-=0.7')
      .from('#ticker', { opacity: 0, duration: 1 }, '-=0.6')
      .from('#aboutCounters > *', { ...cssSafe, y: 30, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.08, clearProps: 'transform,opacity' }, '-=0.8');
  }

  // Hero content drifts up and fades as you scroll into the page
  const heroContent = $('#hero > .z-10');
  if (heroContent) {
    gsap.to(heroContent, {
      yPercent: -40, opacity: 0.1, ease: 'none',
      scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true }
    });
  }

  // Featured slideshow: images glide inside their frame (depth parallax)
  const slideImgs = $all('#slides img');
  if (slideImgs.length) {
    gsap.fromTo(slideImgs, { yPercent: -6, scale: 1.14 }, {
      yPercent: 6, scale: 1.14, ease: 'none',
      scrollTrigger: { trigger: '#slideshow', start: 'top bottom', end: 'bottom top', scrub: true }
    });
  }

  // Section titles: letters rise in 3D, then the contour line draws underneath
  if (hasSplit) {
    $all('.section-title').forEach(h => {
      h.classList.remove('reveal', 'is-visible'); // GSAP takes over from the CSS reveal
      const split = SplitText.create(h, { type: 'words,chars' });
      gsap.from(split.chars, {
        yPercent: 70, rotateX: -80, opacity: 0, transformPerspective: 500,
        duration: 0.9, ease: 'expo.out', stagger: 0.016,
        scrollTrigger: { trigger: h, start: 'top 88%', once: true, onEnter: () => h.classList.add('is-in') }
      });
    });
  }

  // Positions shift once images and fonts finish loading
  window.addEventListener('load', () => ScrollTrigger.refresh());
}

// === Scroll Reveal: headings & cards rise in as they enter the viewport ===
function mountReveal() {
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const io = new IntersectionObserver((entries) => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      en.target.classList.add('is-visible');
      io.unobserve(en.target);
    });
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });

  // Every page/section heading gets the same editorial title style and entrance
  // (+ contour line, see styles.css §12). Headings inside cards move with their card.
  // Small sub-headings (e.g. skill categories) keep their size and rise in with their group.
  const isOwnHeading = h => !h.closest('#hero, .card, nav, footer, #navbar')
    && !h.matches('.text-lg, .text-base, .text-sm');
  $all('main h1, section h2, section h3').filter(isOwnHeading)
    .forEach(h => h.classList.add('section-title'));

  $all('.section-title, .card, #faceRaster, #skills > div, .flip3d, .contact-card').forEach(el => {
    if (el.closest('#hero')) return; // the hero is already on screen behind the loader
    // Small stagger between siblings (e.g. cards in a grid)
    const idx = el.parentElement ? [...el.parentElement.children].indexOf(el) : 0;
    el.style.setProperty('--rv-delay', `${Math.min(idx, 5) * 60}ms`);
    el.classList.add('reveal');
    io.observe(el);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  mountAllEmails();
  mountNavigation();
  applyNav();

  if ($('#loadingScreen')) mountLoading();
  // Content is built first and anything that measures the page runs after it,
  // so the page lays out once instead of after every section
  if ($('#about')) mountAbout();
  if ($('#projects')) mountProjectsCarousel();
  if ($('#expList')) mountExperience();
  if ($('#pubRecent')) mountPublications();
  if ($('#achvPreview')) mountAchvPreview();
  if ($('#footerLinks')) mountFooter();
  if ($('#servicesList')) mountServices();
  if ($('#reviewsList')) mountReviews();
  if ($('#contact')) mountContact();
  mountFlipCards();
  if ($('#blogTrack')) mountBlogCarousel();
  if ($('#mediaTrack')) mountMediaCarousel();
  if ($('#blogList')) mountBlogsPage();

  initDefaultParticles();
  if ($('#heroName')) {
    mountHero();
    mountFeaturedRing();
  }
  if ($('#skillSphere')) mountSkillSphere();
  if ($('#magicBtn')) mountMagicMode();
  if ($('#faceRaster')) mountFaceRaster();
  mountLiquidGlass();
  mountHeroScene();
  mountTilt();
  mountMagnetic();
  mountCursor();
  mountDragScroll();

  if (window.lucide) lucide.createIcons();

  // After every page's own content has rendered (subpages render in their own DOMContentLoaded handlers)
  setTimeout(() => {
    mountReveal();
    mountMotion();
  }, 0);
});
