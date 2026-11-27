const root = document.documentElement;
root.classList.add('js');

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const desktop = matchMedia('(min-width: 800px)');
const motionButton = document.querySelector<HTMLButtonElement>('#motion-button');
const hero = document.querySelector<HTMLElement>('.hero');
const heroAction = hero?.querySelector<HTMLElement>('[data-origin="hero"]');
const contact = document.querySelector<HTMLElement>('#contato');
const footer = document.querySelector<HTMLElement>('#rodape');
const sticky = document.querySelector<HTMLElement>('#sticky-cta');
const timeline = document.querySelector<HTMLElement>('[data-timeline]');
let motionPaused = false;

try {
  motionPaused = sessionStorage.getItem('motion') === 'off';
} catch { /* The session may not allow browser storage. */ }

function readMotionPreference() {
  root.dataset.motion = motionPaused || reducedMotion.matches ? 'off' : 'on';
  motionButton?.setAttribute('aria-pressed', String(motionPaused));
  if (motionButton) {
    motionButton.hidden = reducedMotion.matches;
    motionButton.textContent = motionPaused ? 'Retomar animações' : 'Pausar animações';
  }
  scheduleFrame();
  schedulePhaseRotation();
  updateSceneMotion();
}

motionButton?.addEventListener('click', () => {
  motionPaused = !motionPaused;
  try {
    sessionStorage.setItem('motion', motionPaused ? 'off' : 'on');
  } catch { /* Keep the selection active for the current page. */ }
  readMotionPreference();
});
reducedMotion.addEventListener('change', readMotionPreference);

const menu = document.querySelector<HTMLDialogElement>('#mobile-menu');
const menuButton = document.querySelector<HTMLButtonElement>('#menu-button');
menuButton?.addEventListener('click', () => menu?.showModal());
menu?.querySelectorAll('a, [data-close]').forEach(control => {
  control.addEventListener('click', () => menu.close());
});
menu?.addEventListener('close', () => menuButton?.focus({ preventScroll: true }));
desktop.addEventListener('change', () => {
  if (desktop.matches && menu?.open) menu.close();
  scheduleFrame();
});

const phaseControls = Array.from(document.querySelectorAll<HTMLInputElement>('[name="phase"]'));
const panels = Array.from(document.querySelectorAll<HTMLElement>('[data-phase]'));
const care = document.querySelector<HTMLElement>('#atendimento');
const phaseBody = care?.querySelector<HTMLElement>('.care-body');
const phaseOptions = phaseBody?.querySelector<HTMLElement>('.phase-options');
const phaseButton = document.querySelector<HTMLButtonElement>('#phase-motion');
const phaseButtonLabel = phaseButton?.querySelector('[data-phase-motion-label]') ?? phaseButton;
const phaseInterval = 6500;
const phaseRotationAvailable = Boolean(phaseOptions && phaseControls.length > 1 && 'IntersectionObserver' in window);
let phaseAutomatic = true;
let phaseVisible = false;
let phaseHovered = false;
let phaseFocused = false;
let phaseTimer = 0;

function showPhase(value: string, animate: boolean) {
  for (const panel of panels) {
    const active = panel.dataset.phase === value;
    const entering = active && panel.hidden && animate;
    panel.hidden = !active;
    panel.classList.toggle('phase-changed', entering);
  }
}
const selected = phaseControls.find(control => control.checked);
if (selected) showPhase(selected.value, false);

function schedulePhaseRotation() {
  window.clearTimeout(phaseTimer);
  if (!care || !phaseButton || !phaseButtonLabel) return;
  const motionAllowed = root.dataset.motion === 'on';
  const rotating = phaseRotationAvailable && motionAllowed && phaseAutomatic && phaseVisible
    && !document.hidden && !phaseHovered && !phaseFocused;
  phaseButton.hidden = reducedMotion.matches || !phaseRotationAvailable;
  phaseButton.disabled = !motionAllowed;
  phaseButtonLabel.textContent = phaseAutomatic && motionAllowed ? 'Pausar alternância' : 'Reproduzir alternância';
  care.dataset.phaseRotating = String(rotating);
  if (rotating) phaseTimer = window.setTimeout(advancePhase, phaseInterval);
}

function advancePhase() {
  const selectedIndex = phaseControls.findIndex(control => control.checked);
  const next = phaseControls[(selectedIndex + 1) % phaseControls.length];
  next.checked = true;
  showPhase(next.value, true);
  schedulePhaseRotation();
}

function pausePhaseRotation() {
  if (!phaseAutomatic) return;
  phaseAutomatic = false;
  schedulePhaseRotation();
}

for (const control of phaseControls) {
  control.addEventListener('click', pausePhaseRotation);
  control.addEventListener('change', () => {
    if (!control.checked) return;
    pausePhaseRotation();
    showPhase(control.value, root.dataset.motion === 'on');
  });
}

phaseButton?.addEventListener('click', () => {
  phaseAutomatic = !phaseAutomatic;
  schedulePhaseRotation();
});

function isPhaseContent(target: EventTarget | null) {
  return target instanceof Node && Boolean(phaseBody?.contains(target) && !phaseButton?.contains(target));
}

phaseBody?.addEventListener('pointerover', event => {
  if (event.pointerType !== 'mouse') return;
  const hovered = isPhaseContent(event.target);
  if (hovered === phaseHovered) return;
  phaseHovered = hovered;
  schedulePhaseRotation();
});
phaseBody?.addEventListener('pointerleave', event => {
  if (event.pointerType !== 'mouse' || !phaseHovered) return;
  phaseHovered = false;
  schedulePhaseRotation();
});
phaseBody?.addEventListener('focusin', event => {
  phaseFocused = isPhaseContent(event.target);
  schedulePhaseRotation();
});
phaseBody?.addEventListener('focusout', event => {
  phaseFocused = isPhaseContent(event.relatedTarget);
  schedulePhaseRotation();
});
if (phaseOptions && phaseRotationAvailable) {
  const visibility = new IntersectionObserver(([entry]) => {
    phaseVisible = entry.isIntersecting && entry.intersectionRatio >= .25;
    schedulePhaseRotation();
  }, { threshold: .25 });
  visibility.observe(phaseOptions);
}

let framePending = false;
function onFrame() {
  framePending = false;
  if (hero && desktop.matches && root.dataset.motion === 'on' && !document.hidden) {
    const heroBounds = hero.getBoundingClientRect();
    if (heroBounds.bottom > 0) {
      const progress = Math.min(1, Math.max(0, -heroBounds.top / (heroBounds.height * .65)));
      hero.style.setProperty('--portrait-y', (progress * 30).toFixed(1) + 'px');
      hero.style.setProperty('--plane-scale', (1 - progress * .09).toFixed(3));
    }
  } else {
    hero?.style.removeProperty('--portrait-y');
    hero?.style.removeProperty('--plane-scale');
  }

  if (timeline && root.dataset.motion === 'on' && !document.hidden) {
    const bounds = timeline.getBoundingClientRect();
    const visible = innerHeight * .82 - bounds.top;
    const length = desktop.matches ? innerHeight * .37 : bounds.height;
    const progress = Math.min(1, Math.max(0, visible / length));
    timeline.style.setProperty('--timeline-progress', progress.toFixed(3));
  } else {
    timeline?.style.removeProperty('--timeline-progress');
  }

  if (sticky && heroAction && contact && footer) {
    const heroPassed = heroAction.getBoundingClientRect().bottom < 0;
    const contactApproaching = contact.getBoundingClientRect().top < innerHeight * .86;
    sticky.hidden = desktop.matches || !heroPassed || contactApproaching || footer.getBoundingClientRect().top < innerHeight;
  }
}
function scheduleFrame() {
  if (framePending) return;
  framePending = true;
  requestAnimationFrame(onFrame);
}
window.addEventListener('scroll', scheduleFrame, { passive: true });
window.addEventListener('resize', scheduleFrame);
document.addEventListener('visibilitychange', () => {
  scheduleFrame();
  schedulePhaseRotation();
  updateSceneMotion();
});

const sceneVisibility = new Map<Element, boolean>();
const orbitVisibility = new Map<Element, boolean>();
function updateSceneMotion() {
  const motionAllowed = root.dataset.motion === 'on';
  for (const [target, visible] of sceneVisibility) {
    const scene = target.closest('[data-scene], [data-timeline-step]');
    const sceneClass = target.hasAttribute('data-timeline-step') ? 'timeline-reached' : 'scene-active';
    if (!motionAllowed) scene?.classList.remove(sceneClass);
    else if (visible && !document.hidden) scene?.classList.add(sceneClass);
  }
  for (const [orbit, visible] of orbitVisibility) {
    orbit.classList.toggle('orbit-visible', motionAllowed && visible && !document.hidden);
  }
}
if ('IntersectionObserver' in window) {
  const scenes = new IntersectionObserver(entries => {
    for (const entry of entries) {
      sceneVisibility.set(entry.target, entry.isIntersecting && entry.intersectionRatio >= .16);
    }
    updateSceneMotion();
  }, { threshold: .16 });
  // Observe the animated detail, which may sit below the section heading on smaller viewports.
  document.querySelectorAll('.hero-portrait, .growth-illustration, .book-illustration, .review-link, .contact-actions, [data-timeline-step]')
    .forEach(detail => scenes.observe(detail));

  const orbits = new IntersectionObserver(entries => {
    for (const entry of entries) {
      orbitVisibility.set(entry.target, entry.isIntersecting && entry.intersectionRatio >= .03);
    }
    updateSceneMotion();
  }, { threshold: .03 });
  document.querySelectorAll('[data-orbit]').forEach(section => orbits.observe(section));
}
readMotionPreference();

document.addEventListener('click', event => {
  if (!(event.target instanceof Element)) return;
  const trigger = event.target.closest<HTMLElement>('[data-event]');
  if (trigger) document.dispatchEvent(new CustomEvent('site:analytics', {
    detail: { name: trigger.dataset.event, origin: trigger.dataset.origin },
  }));
});
