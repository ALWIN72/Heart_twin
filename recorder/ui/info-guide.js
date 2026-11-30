/**
 * ui/info-guide.js - First-Visit Per-Page Walkthrough & Step-by-Step Guide
 * Shows a clean, one-time comment-bubble walkthrough when a user first opens
 * each page (starting with Home after sign-in), explaining what ECHO does
 * and how to use each feature step by step.
 */

import { navigateTo } from './nav.js';

const SEEN_STORAGE_KEY = 'echo_seen_walkthrough_v1';

const PAGE_WALKTHROUGHS = {
  home: {
    step: 'Welcome to ECHO • Step 1',
    target: '#home-start-record-btn',
    title: 'What ECHO Does & How to Start',
    desc: 'ECHO measures your heart rate (BPM) and chest micro-vibrations using your phone\'s motion sensor. For best results, lie flat, place the phone on your center chest (lower sternum), and collect 6+ resting recordings (10–15 across 2–3 days is ideal) to train your personal model.',
    nextScreen: 'record-browse',
    nextLabel: 'Next: Record →'
  },
  'record-browse': {
    step: 'Step 2 • Choose Protocol',
    target: '.browse-card',
    title: 'Pick Your Recording Mode',
    desc: 'Choose "Morning Check / Resting" for your daily baseline while lying still. Use "Post-Activity" only after walking or exercise so active heart rates stay separate from your resting baseline.',
    nextScreen: 'calm',
    nextLabel: 'Next: Calm →'
  },
  'record-player': {
    step: 'Recording Tips',
    target: '#player-stop-btn',
    title: 'Hold Still & Breathe Normally',
    desc: 'Keep your phone flat on your lower sternum and avoid talking or moving during the 60-second capture. Watch the live signal quality indicator turn green before finishing.',
    nextScreen: null
  },
  calm: {
    step: 'Step 3 • Resonant Calm',
    target: '#calm-record-now-btn',
    title: 'Steady Your Heart Rhythm First',
    desc: 'Breathing automatically starts at 5.5 breaths/min to calm your nervous system before a check. Switching to another tab stops it automatically, or tap "Record Your Heart Now" when ready.',
    nextScreen: 'trends',
    nextLabel: 'Next: Trends →'
  },
  result: {
    step: 'Your Result',
    target: '#res-save-btn',
    title: 'Understand & Save Your Reading',
    desc: 'Your BPM is classified against real-world resting and high heart rate thresholds. Expand "Clinical & HRV Metrics" for deeper variability stats, then tap "Save Recording" to add it to your history.',
    nextScreen: null
  },
  trends: {
    step: 'Step 4 • Trends & History',
    target: '.trends-seg-btn',
    title: 'Track Changes Over Time',
    desc: 'View your heart rate trend across 7 Days, 30 Days, or All recordings. Tap any saved row to inspect its details, or tap ✕ to permanently remove a recording.',
    nextScreen: 'profile',
    nextLabel: 'Next: Profile →'
  },
  profile: {
    step: 'Step 5 • Train ECHO Model',
    target: '#profile-train-btn',
    title: 'Train Your Personal Baseline',
    desc: 'Once you have 6+ resting recordings, tap "Train My ECHO Model". ECHO learns your personal heartbeat pattern and displays your Resting HR baseline and KL boundary right here.',
    nextScreen: 'share',
    nextLabel: 'Next: Doctor Report →'
  },
  share: {
    step: 'Step 6 • Doctor Summary',
    target: '#share-print-btn',
    title: '30-Day Clinical Summary',
    desc: 'Review your 30-day resting heart rate, HRV, and recent readings in one report. Use Print / Save PDF to share it with your doctor.',
    nextScreen: null
  }
};

function getSeenPages() {
  try {
    const raw = localStorage.getItem(SEEN_STORAGE_KEY);
    return new Set(raw ? JSON.parse(raw) : []);
  } catch (_) {
    return new Set();
  }
}

function markPageSeen(screenId) {
  try {
    const seen = getSeenPages();
    seen.add(screenId);
    localStorage.setItem(SEEN_STORAGE_KEY, JSON.stringify([...seen]));
  } catch (_) {}
}

export function closeInfoBubble() {
  document.getElementById('info-bubble-backdrop')?.remove();
  document.getElementById('info-bubble-popover')?.remove();
}

export function showWalkthroughBubble(screenId, { force = false } = {}) {
  const guide = PAGE_WALKTHROUGHS[screenId];
  if (!guide) return;

  if (!force) {
    const seen = getSeenPages();
    if (seen.has(screenId)) return;
    markPageSeen(screenId);
  }

  closeInfoBubble();

  const root = document.getElementById('app-root') || document.body;
  const anchorEl = guide.target ? document.querySelector(guide.target) : null;

  const backdrop = document.createElement('div');
  backdrop.id = 'info-bubble-backdrop';
  backdrop.className = 'info-bubble-backdrop';
  backdrop.addEventListener('click', closeInfoBubble);

  const pop = document.createElement('div');
  pop.id = 'info-bubble-popover';
  pop.className = 'info-bubble-popover';
  pop.setAttribute('role', 'dialog');

  pop.innerHTML = `
    <div class="info-bubble-arrow" id="info-bubble-arrow"></div>
    <div class="info-bubble-header">
      <span class="info-bubble-badge">${guide.step}</span>
      <button type="button" class="info-bubble-close" aria-label="Close guide">✕</button>
    </div>
    <div class="info-bubble-title">${guide.title}</div>
    <div class="info-bubble-desc">${guide.desc}</div>
    <div class="info-bubble-actions">
      <button type="button" class="info-bubble-sec" id="info-bubble-ok">Got it</button>
      ${guide.nextScreen ? `<button type="button" class="info-bubble-pri" id="info-bubble-next">${guide.nextLabel || 'Next →'}</button>` : ''}
    </div>
  `;

  root.appendChild(backdrop);
  root.appendChild(pop);

  pop.querySelector('.info-bubble-close')?.addEventListener('click', closeInfoBubble);
  pop.querySelector('#info-bubble-ok')?.addEventListener('click', closeInfoBubble);
  pop.querySelector('#info-bubble-next')?.addEventListener('click', () => {
    closeInfoBubble();
    navigateTo(guide.nextScreen);
    if (force) {
      setTimeout(() => showWalkthroughBubble(guide.nextScreen, { force: true }), 200);
    }
  });

  // Position speech bubble dynamically relative to anchor inside #app-root
  const rootRect = root.getBoundingClientRect();
  const anchorRect = anchorEl ? anchorEl.getBoundingClientRect() : {
    left: rootRect.left + rootRect.width / 2 - 10,
    right: rootRect.left + rootRect.width / 2 + 10,
    top: rootRect.top + rootRect.height * 0.35,
    bottom: rootRect.top + rootRect.height * 0.35 + 20,
    width: 20,
    height: 20
  };

  const popRect = pop.getBoundingClientRect();
  const margin = 14;
  let left = (anchorRect.left - rootRect.left) + anchorRect.width / 2 - popRect.width / 2;
  left = Math.max(margin, Math.min(left, rootRect.width - popRect.width - margin));

  const spaceBelow = rootRect.bottom - anchorRect.bottom;
  const placeBelow = spaceBelow > popRect.height + 24;
  let top = placeBelow
    ? (anchorRect.bottom - rootRect.top) + 12
    : (anchorRect.top - rootRect.top) - popRect.height - 12;
  top = Math.max(margin, Math.min(top, rootRect.height - popRect.height - margin));

  pop.style.left = `${Math.round(left)}px`;
  pop.style.top = `${Math.round(top)}px`;

  const arrow = pop.querySelector('#info-bubble-arrow');
  if (arrow) {
    const anchorCenterX = (anchorRect.left - rootRect.left) + anchorRect.width / 2;
    const arrowLeft = Math.max(18, Math.min(anchorCenterX - left - 7, popRect.width - 32));
    arrow.style.left = `${Math.round(arrowLeft)}px`;
    arrow.classList.add(placeBelow ? 'arrow-top' : 'arrow-bottom');
  }
}

export function onPageOpened(screenId) {
  if (!PAGE_WALKTHROUGHS[screenId]) {
    closeInfoBubble();
    return;
  }
  setTimeout(() => {
    showWalkthroughBubble(screenId, { force: false });
  }, 220);
}

export function initInfoGuide() {
  document.addEventListener('click', (e) => {
    const tourBtn = e.target.closest('#home-tour-btn, #drawer-tour-btn');
    if (tourBtn) {
      e.preventDefault();
      document.getElementById('home-slide-menu')?.classList.remove('active');
      document.getElementById('home-drawer-backdrop')?.classList.remove('active');
      navigateTo('home');
      setTimeout(() => showWalkthroughBubble('home', { force: true }), 180);
    }
  });
}
