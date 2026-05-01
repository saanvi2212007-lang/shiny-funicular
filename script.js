/* ================================================
   Birthday Card — JavaScript
   ================================================ */

'use strict';

// ─── State ────────────────────────────────────────
let currentPage = 0;
const totalPages = 4;
let isTransitioning = false;

// ─── DOM refs ─────────────────────────────────────
const pages   = document.querySelectorAll('.page');
const dots    = document.querySelectorAll('.nav-dot');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const canvas  = document.getElementById('particleCanvas');
const ctx     = canvas.getContext('2d');

// ─── Page Navigation ──────────────────────────────
function goToPage(index) {
  if (isTransitioning || index === currentPage) return;
  if (index < 0 || index >= totalPages) return;

  isTransitioning = true;

  const old = currentPage;
  currentPage = index;

  // Determine direction
  const goingForward = index > old;

  // Animate out old page
  pages[old].classList.remove('active');
  pages[old].classList.add(goingForward ? 'exit-left' : 'exit-right');

  // After exit anim completes, clean up
  setTimeout(() => {
    pages[old].classList.remove('exit-left', 'exit-right');
    // Reset animations on inactive page
    resetPageAnimations(pages[old]);
  }, 750);

  // Animate in new page
  pages[index].classList.add('active');
  // Replay animations
  triggerPageAnimations(pages[index]);

  // Update dots
  dots.forEach((d, i) => d.classList.toggle('active', i === index));

  // Update arrows
  prevBtn.disabled = index === 0;
  nextBtn.disabled = index === totalPages - 1;

  // Page-specific triggers
  if (index === 0) spawnConfetti('confetti1');
  if (index === 1) spawnConfetti('confetti2');

  setTimeout(() => { isTransitioning = false; }, 800);
}

function nextPage() { goToPage(currentPage + 1); }
function prevPage() { goToPage(currentPage - 1); }

// ─── Animations ───────────────────────────────────
function resetPageAnimations(page) {
  page.querySelectorAll('.animate-fadein').forEach(el => {
    el.style.animation = 'none';
    el.offsetHeight; // reflow
    el.style.animation = '';
  });
}

function triggerPageAnimations(page) {
  page.querySelectorAll('.animate-fadein').forEach(el => {
    el.style.animation = 'none';
    el.offsetHeight;
    el.style.animation = '';
  });
}

// ─── Confetti ─────────────────────────────────────
const CONFETTI_COLORS = [
  '#7ec8e3', '#4a9fd4', '#b8d9f0', '#1a5f8f',
  '#f0d080', '#ffffff', '#d4e8f7', '#60a5fa'
];

function spawnConfetti(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  // Clear old pieces
  container.innerHTML = '';

  const count = 45;
  for (let i = 0; i < count; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';

    const color = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
    const left  = Math.random() * 100;
    const delay = Math.random() * 3;
    const duration = 4 + Math.random() * 4;
    const size  = 5 + Math.random() * 6;
    const shape = Math.random() > 0.5 ? '50%' : '2px';

    piece.style.cssText = `
      left: ${left}%;
      width: ${size}px;
      height: ${size}px;
      background: ${color};
      border-radius: ${shape};
      animation-delay: ${delay}s;
      animation-duration: ${duration}s;
    `;
    container.appendChild(piece);
  }
}

// ─── Particle Canvas ──────────────────────────────
function resizeCanvas() {
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
}

class Particle {
  constructor() { this.reset(true); }

  reset(initial = false) {
    this.x    = Math.random() * canvas.width;
    this.y    = initial ? Math.random() * canvas.height : canvas.height + 10;
    this.size = Math.random() * 2.5 + 0.5;
    this.speedY = -(Math.random() * 0.6 + 0.2);
    this.speedX = (Math.random() - 0.5) * 0.4;
    this.opacity = 0;
    this.maxOpacity = Math.random() * 0.6 + 0.2;
    this.fadeSpeed = Math.random() * 0.008 + 0.004;
    this.fadingIn  = true;
    this.color = this.randomColor();
    this.twinkle = Math.random() * Math.PI * 2;
    this.twinkleSpeed = Math.random() * 0.03 + 0.01;
  }

  randomColor() {
    const colors = [
      '126,200,227',
      '74,159,212',
      '184,217,240',
      '212,232,247',
      '255,255,255'
    ];
    return colors[Math.floor(Math.random() * colors.length)];
  }

  update() {
    this.x += this.speedX;
    this.y += this.speedY;
    this.twinkle += this.twinkleSpeed;

    const twinkleFactor = 0.5 + Math.sin(this.twinkle) * 0.5;

    if (this.fadingIn) {
      this.opacity += this.fadeSpeed;
      if (this.opacity >= this.maxOpacity) this.fadingIn = false;
    } else {
      // Slightly fade based on twinkle
    }

    if (this.y < -10 || this.x < -10 || this.x > canvas.width + 10) {
      this.reset(false);
    }

    this._twinkleFactor = twinkleFactor;
  }

  draw() {
    const alpha = this.opacity * this._twinkleFactor;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${this.color}, ${alpha})`;
    ctx.fill();

    // Tiny glow for larger particles
    if (this.size > 1.5) {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size * 2.2, 0, Math.PI * 2);
      const grad = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.size * 2.2);
      grad.addColorStop(0, `rgba(${this.color}, ${alpha * 0.3})`);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.fill();
    }
  }
}

const PARTICLE_COUNT = 120;
let particles = [];

function initParticles() {
  particles = [];
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    particles.push(new Particle());
  }
}

function animateParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles.forEach(p => {
    p.update();
    p.draw();
  });
  requestAnimationFrame(animateParticles);
}

// ─── Touch / Keyboard ────────────────────────────
let touchStartX = 0;
let touchStartY = 0;

document.addEventListener('touchstart', e => {
  touchStartX = e.changedTouches[0].clientX;
  touchStartY = e.changedTouches[0].clientY;
}, { passive: true });

document.addEventListener('touchend', e => {
  const dx = e.changedTouches[0].clientX - touchStartX;
  const dy = e.changedTouches[0].clientY - touchStartY;
  if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 50) {
    if (dx < 0) nextPage();
    else prevPage();
  }
}, { passive: true });

document.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') nextPage();
  if (e.key === 'ArrowLeft'  || e.key === 'ArrowUp')   prevPage();
});

// Mouse wheel navigation
let wheelCooldown = false;
document.addEventListener('wheel', e => {
  if (wheelCooldown) return;
  wheelCooldown = true;
  if (e.deltaY > 30) nextPage();
  else if (e.deltaY < -30) prevPage();
  setTimeout(() => { wheelCooldown = false; }, 900);
}, { passive: true });

// ─── CSS exit-right ───────────────────────────────
// Inject exit-right style dynamically
const styleTag = document.createElement('style');
styleTag.textContent = `
  .page.exit-right {
    opacity: 0;
    transform: translateX(100%) scale(0.96);
    transition: opacity 0.75s cubic-bezier(0.4,0,0.2,1),
                transform 0.75s cubic-bezier(0.4,0,0.2,1);
  }
`;
document.head.appendChild(styleTag);

// ─── Init ─────────────────────────────────────────
function init() {
  resizeCanvas();
  initParticles();
  animateParticles();

  // Set initial state
  prevBtn.disabled = true;  // on page 0
  nextBtn.disabled = false;

  // Spawn confetti on cover
  spawnConfetti('confetti1');

  // Page 0 is already active in HTML
  pages.forEach((p, i) => { if (i !== 0) p.classList.remove('active'); });
}

window.addEventListener('resize', () => {
  resizeCanvas();
});

// Run after DOM ready
document.addEventListener('DOMContentLoaded', init);
// Also run immediately if DOM is already loaded
if (document.readyState !== 'loading') init();
