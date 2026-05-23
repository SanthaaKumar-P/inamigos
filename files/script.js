/* ================================================================
   InAmigos Foundation – script.js  (Complete & Final)
   ================================================================ */
(function () {
  'use strict';

  /* ── 1. PARTICLE CANVAS ─────────────────────────────────────── */
  const canvas = document.getElementById('particleCanvas');
  const ctx    = canvas.getContext('2d');
  let W, H, mx = 0, my = 0;

  function resizeCanvas() { W = canvas.width = innerWidth; H = canvas.height = innerHeight; }
  resizeCanvas();
  addEventListener('resize', resizeCanvas);

  const COLS = [
    'rgba(231,111,81,.52)', 'rgba(45,134,83,.45)',
    'rgba(201,168,76,.45)', 'rgba(255,255,255,.28)'
  ];

  class Particle {
    constructor() { this.reset(true); }
    reset(init) {
      this.x  = Math.random() * W;
      this.y  = init ? Math.random() * H : H + 15;
      this.sz = Math.random() * 3.8 + 1;
      this.vy = -(Math.random() * .75 + .28);
      this.vx = (Math.random() - .5) * .38;
      this.op = Math.random() * .55 + .18;
      this.col = COLS[Math.floor(Math.random() * COLS.length)];
      this.leaf = Math.random() > .5;
      this.rot  = Math.random() * Math.PI * 2;
      this.rsp  = (Math.random() - .5) * .022;
    }
    update() {
      this.y   += this.vy;
      this.x   += this.vx;
      this.rot += this.rsp;
      const dx = this.x - mx, dy = this.y - my;
      const d  = Math.sqrt(dx * dx + dy * dy);
      if (d < 95) {
        const f = (95 - d) / 95;
        this.x += (dx / d) * f * 2;
        this.y += (dy / d) * f * 2;
      }
      if (this.y < -18) this.reset(false);
    }
    draw() {
      ctx.save();
      ctx.globalAlpha = this.op;
      ctx.translate(this.x, this.y);
      ctx.rotate(this.rot);
      ctx.fillStyle = this.col;
      ctx.beginPath();
      if (this.leaf) ctx.ellipse(0, 0, this.sz * 1.45, this.sz * .62, 0, 0, Math.PI * 2);
      else           ctx.arc(0, 0, this.sz, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  const particles = Array.from({ length: 60 }, () => new Particle());

  (function animLoop() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(animLoop);
  })();

  /* ── 2. MOUSE GLOW ──────────────────────────────────────────── */
  const glow = document.getElementById('mouseGlow');
  addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    glow.style.opacity = '1';
    glow.style.left = mx + 'px';
    glow.style.top  = my + 'px';
  });
  addEventListener('mouseleave', () => glow.style.opacity = '0');

  /* ── 3. NAVBAR ──────────────────────────────────────────────── */
  const navbar   = document.getElementById('navbar');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');

  addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', scrollY > 75);
    let cur = '';
    sections.forEach(s => { if (scrollY >= s.offsetTop - 130) cur = s.id; });
    navLinks.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + cur));
  });

  /* ── 4. HAMBURGER ───────────────────────────────────────────── */
  const ham  = document.getElementById('hamburger');
  const nll  = document.getElementById('navLinks');
  ham.addEventListener('click', () => {
    ham.classList.toggle('open');
    nll.classList.toggle('mobile-open');
  });
  nll.querySelectorAll('a').forEach(a =>
    a.addEventListener('click', () => { ham.classList.remove('open'); nll.classList.remove('mobile-open'); })
  );

  /* ── 5. TYPEWRITER ──────────────────────────────────────────── */
  const twEl    = document.getElementById('typewriter');
  const phrases = [
    'Empowering communities across India.',
    'Feeding the hungry, healing the earth.',
    'Building a future of dignity for all.',
    'One act of compassion at a time.',
    'Join us — Be an Amigo.',
  ];
  let pi = 0, ci = 0, del = false;
  function typeWrite() {
    const ph = phrases[pi];
    twEl.textContent = del ? ph.substring(0, ci--) : ph.substring(0, ci++);
    let sp = del ? 40 : 68;
    if (!del && ci === ph.length + 1) { sp = 2100; del = true; }
    else if (del && ci === 0)         { del = false; pi = (pi + 1) % phrases.length; sp = 480; }
    setTimeout(typeWrite, sp);
  }
  typeWrite();

  /* ── 6. INTERSECTION OBSERVER – REVEAL ─────────────────────── */
  const ro = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); ro.unobserve(e.target); } });
  }, { threshold: .13, rootMargin: '0px 0px -55px 0px' });
  document.querySelectorAll('.reveal, .fade-in-up').forEach(el => ro.observe(el));

  /* ── 7. COUNTER ANIMATION ───────────────────────────────────── */
  const counted = new Set();
  const co = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting && !counted.has(e.target)) {
        counted.add(e.target);
        const target = parseInt(e.target.dataset.target, 10);
        const dur = 1900, step = target / (dur / 16);
        let cur = 0;
        const t = setInterval(() => {
          cur += step;
          if (cur >= target) { cur = target; clearInterval(t); }
          e.target.textContent = Math.floor(cur).toLocaleString('en-IN');
        }, 16);
        co.unobserve(e.target);
      }
    });
  }, { threshold: .5 });
  document.querySelectorAll('.counter').forEach(el => co.observe(el));

  /* ── 8. TESTIMONIAL SLIDER ──────────────────────────────────── */
  const track     = document.getElementById('testimonialTrack');
  const dotsWrap  = document.getElementById('testiDots');
  const prevBtn   = document.getElementById('testiPrev');
  const nextBtn   = document.getElementById('testiNext');
  const items     = track ? [...track.querySelectorAll('.testimonial-item')] : [];
  let cur = 0, autoT;

  if (items.length) {
    items.forEach((_, i) => {
      const d = document.createElement('div');
      d.className = 'testi-dot' + (i === 0 ? ' active' : '');
      d.onclick = () => { clearInterval(autoT); go(i); startAuto(); };
      dotsWrap.appendChild(d);
    });

    function go(i) {
      cur = (i + items.length) % items.length;
      track.style.transform = `translateX(-${cur * 100}%)`;
      dotsWrap.querySelectorAll('.testi-dot').forEach((d, j) => d.classList.toggle('active', j === cur));
    }
    function startAuto() { autoT = setInterval(() => go(cur + 1), 4400); }

    prevBtn.onclick = () => { clearInterval(autoT); go(cur - 1); startAuto(); };
    nextBtn.onclick = () => { clearInterval(autoT); go(cur + 1); startAuto(); };
    startAuto();
  }

  /* ── 9. IMPACT CALCULATOR ───────────────────────────────────── */
  const slider  = document.getElementById('donationSlider');
  const amtEl   = document.getElementById('donationAmount');
  const mealsEl = document.getElementById('mealsCount');
  const treesEl = document.getElementById('treesCount');
  const animEl  = document.getElementById('animalsCount');

  function updateCalc(v) {
    v = parseInt(v, 10);
    amtEl.textContent   = v.toLocaleString('en-IN');
    mealsEl.textContent = Math.floor(v / 20);
    treesEl.textContent = Math.max(1, Math.floor(v / 250));
    animEl.textContent  = Math.floor(v / 150);
  }
  if (slider) { slider.oninput = () => updateCalc(slider.value); updateCalc(slider.value); }

  /* ── 10. PROJECT MODALS ─────────────────────────────────────── */
  const modalData = {
    seva: {
      tag: 'Food & Clothing', title: 'Project Seva',
      body: `<p>Project Seva is the heartbeat of InAmigos Foundation — a commitment that no one goes to bed hungry. Since 2020, we have distributed over <strong>50,000+ meals</strong> to underprivileged individuals across India.</p>
<p>Beyond food, we run regular clothing drives providing warm clothes in winter and essentials throughout the year. Every person deserves dignity — and Seva is our promise to the world.</p>
<p><strong>Key Activities:</strong> Daily meal distribution · Clothing camps · Winter relief drives · Essential supply kits · Festival celebrations for marginalised communities</p>`
    },
    bachpanshala: {
      tag: 'Education', title: 'Project Bachpanshala',
      body: `<p>Bachpanshala — meaning "school of childhood" — is where underprivileged children discover the joy of learning. We bring digital literacy, life skills, and quality education to children with limited access.</p>
<p>Our trained volunteers conduct interactive sessions covering academics, computers, art, and emotional well-being, because a child's development goes far beyond textbooks.</p>
<p><strong>Key Activities:</strong> Digital literacy programs · Reading circles · Life skills workshops · Scholarship support · Child empowerment drives</p>`
    },
    jeev: {
      tag: 'Animal Welfare', title: 'Project Jeev',
      body: `<p><em>Jeev</em> means "life" — and at InAmigos, we believe every living being deserves compassion. Project Jeev focuses on the welfare of stray and injured animals, providing regular food, rescue support, and shelter assistance.</p>
<p>Our volunteers run feeding drives and partner with local shelters to ensure rescued animals receive proper care and a chance at a better life.</p>
<p><strong>Key Activities:</strong> Daily feeding drives · Rescue operations · Veterinary assistance · Adoption support · Animal welfare awareness campaigns</p>`
    },
    udaan: {
      tag: 'Women Empowerment', title: 'Project Udaan',
      body: `<p><em>Udaan</em> means "flight" — and this project is dedicated to helping women soar. We have empowered over <strong>900+ women</strong> through skill development, financial literacy, and self-help group formation across India.</p>
<p>From sewing and handicrafts to digital skills and entrepreneurship, we equip women with tools for financial independence. We also run critical menstrual hygiene awareness programs in rural communities.</p>
<p><strong>Key Activities:</strong> Skill development workshops · Self-help groups · Menstrual hygiene awareness · Financial literacy · Entrepreneurship support</p>`
    },
    prakriti: {
      tag: 'Environment', title: 'Project Prakriti',
      body: `<p><em>Prakriti</em> means "nature" — and this initiative is our love letter to the earth. We have planted over <strong>20,000+ saplings</strong> across India through organised tree plantation drives and environment conservation campaigns.</p>
<p>We collaborate with schools, colleges, and local bodies to build a culture of sustainability — from cleanliness drives to eco-awareness programs.</p>
<p><strong>Key Activities:</strong> Tree plantation drives · Environmental awareness campaigns · Cleanliness drives · Eco-friendly celebration initiatives · Green school programs</p>`
    },
    vikas: {
      tag: 'Skills & Employment', title: 'Project Vikas',
      body: `<p><em>Vikas</em> means "development" — and this flagship program has trained over <strong>30,000+ interns</strong> from across India in structured internship programs in digital marketing, HR, content writing, social media, and more.</p>
<p>Every intern receives hands-on training, mentoring, and a certificate that boosts their career. Through Vikas, we are building India's most compassionate, skilled workforce.</p>
<p><strong>Key Activities:</strong> Digital marketing internships · HR & recruitment programs · Content writing courses · Career mentoring · Certified skill development</p>`
    },
  };

  const overlay    = document.getElementById('modalOverlay');
  const mContent   = document.getElementById('modalContent');
  const mClose     = document.getElementById('modalClose');

  document.querySelectorAll('.project-learn-btn').forEach(btn =>
    btn.addEventListener('click', () => {
      const d = modalData[btn.dataset.modal];
      if (!d) return;
      mContent.innerHTML = `<div class="modal-tag">${d.tag}</div><h2>${d.title}</h2>${d.body}`;
      overlay.classList.add('open');
      document.body.style.overflow = 'hidden';
    })
  );

  function closeModal() { overlay.classList.remove('open'); document.body.style.overflow = ''; }
  mClose.addEventListener('click', closeModal);
  overlay.addEventListener('click', e => { if (e.target === overlay) closeModal(); });

  /* ── 11. GALLERY LIGHTBOX ───────────────────────────────────── */
  const lbox    = document.getElementById('lightbox');
  const lbCon   = document.getElementById('lightboxContent');
  const lbClose = document.getElementById('lightboxClose');

  document.querySelectorAll('.gallery-item').forEach(item =>
    item.addEventListener('click', () => {
      const title = item.dataset.title || 'InAmigos Foundation';
      lbCon.innerHTML = `
        <div style="font-size:3.8rem;margin-bottom:.8rem;opacity:.5"><i class="fas fa-images"></i></div>
        <p style="font-size:.8rem;color:rgba(255,255,255,.5);margin-bottom:.3rem;font-family:'DM Sans',sans-serif">Campaign Moment</p>
        <h2>${title}</h2>
        <p>InAmigos Foundation — making a difference, one moment at a time.</p>`;
      lbox.classList.add('open');
      document.body.style.overflow = 'hidden';
    })
  );

  function closeLB() { lbox.classList.remove('open'); document.body.style.overflow = ''; }
  lbClose.addEventListener('click', closeLB);
  lbox.addEventListener('click', e => { if (e.target === lbox) closeLB(); });

  /* ── 12. RIPPLE AREA ────────────────────────────────────────── */
  const ripArea = document.getElementById('rippleArea');
  if (ripArea) {
    ripArea.addEventListener('click', e => {
      const r = ripArea.getBoundingClientRect();
      const c = document.createElement('div');
      c.className = 'ripple-circle';
      c.style.left = (e.clientX - r.left) + 'px';
      c.style.top  = (e.clientY - r.top)  + 'px';
      ripArea.appendChild(c);
      setTimeout(() => c.remove(), 800);
    });
  }

  /* ── 13. MAP DOT HOVER ──────────────────────────────────────── */
  document.querySelectorAll('.map-state-dot').forEach(dot => {
    const sp = dot.querySelector('span');
    dot.addEventListener('mouseenter', () => sp.style.opacity = '1');
    dot.addEventListener('mouseleave', () => sp.style.opacity = '0');
  });

  /* ── 14. SMOOTH SCROLL ──────────────────────────────────────── */
  document.querySelectorAll('a[href^="#"]').forEach(a =>
    a.addEventListener('click', function (e) {
      const t = document.querySelector(this.getAttribute('href'));
      if (t) { e.preventDefault(); t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    })
  );

  /* ── 15. ESC KEY ────────────────────────────────────────────── */
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { closeModal(); closeLB(); }
  });

  /* ── 16. CARD MOUSE-GLOW (perspective tilt on hover) ───────── */
  document.querySelectorAll('.project-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const r  = card.getBoundingClientRect();
      const x  = (e.clientX - r.left) / r.width  - .5;
      const y  = (e.clientY - r.top)  / r.height - .5;
      card.style.transform = `translateY(-8px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg)`;
    });
    card.addEventListener('mouseleave', () => card.style.transform = '');
  });

  /* ── 17. ACTIVE NAV HIGHLIGHT ON LOAD ───────────────────────── */
  navLinks.forEach(l => {
    if (l.getAttribute('href') === '#home') l.classList.add('active');
  });

  console.log('%c🌱 InAmigos Foundation', 'color:#2D8653;font-size:14px;font-weight:bold;');
  console.log('%cTogether We Create Hope — inamigosfoundation.org.in', 'color:#E76F51;font-size:11px');
})();
