/**
 * ui/info-guide.js - Dynamic "i" Mark Comment-Bubble Guideline System
 * Attaches interactive "i" badges to buttons across all screens and provides
 * a Start-to-End guided walkthrough with animated speech-bubble graphics.
 */

import { navigateTo } from './nav.js';

export const INFO_REGISTRY = {
  // Bottom Navigation Tabs
  'nav-home': {
    title: 'Home Tab',
    desc: 'Your daily heart dashboard. Shows your latest BPM, ECHO status, calibration progress, and quick shortcuts to start a check.',
    step: 'Overview'
  },
  'nav-record': {
    title: 'Record Tab',
    desc: 'Choose a heart recording session (Resting, Calm, or Post-Activity) and capture 60 seconds of chest micro-vibrations.',
    step: 'Step 2 of 6'
  },
  'nav-calm': {
    title: 'Calm Tab',
    desc: 'Auto-starts a 2-minute 5.5 breaths/min resonant breathing guide to steady your heart rate variability before recording.',
    step: 'Step 3 of 6'
  },
  'nav-trends': {
    title: 'Trends Tab',
    desc: 'View your 7-day, 30-day, or all-time BPM charts, stability score, and manage or delete past recordings.',
    step: 'Step 5 of 6'
  },
  'nav-profile': {
    title: 'Profile Tab',
    desc: 'Train your personal ECHO neural network model, inspect what baseline ECHO learned, export CSVs, or sign out.',
    step: 'Step 6 of 6'
  },

  // Auth & Onboarding
  'auth-login-tab': {
    title: 'Sign In',
    desc: 'Access your existing ECHO account so your recordings and personal model sync across devices.'
  },
  'auth-register-tab': {
    title: 'Create Account',
    desc: 'Register a new profile. A unique Subject ID (e.g. #1004) is assigned automatically to keep your heart data private.'
  },
  'auth-submit': {
    title: 'Continue to ECHO',
    desc: 'Signs you in or creates your account and loads your synced heart recordings from the cloud.'
  },
  'onboarding-start': {
    title: 'Get Started',
    desc: 'Completes the quick intro and takes you straight to your ECHO Home dashboard.'
  },

  // Home Screen
  'home-tour': {
    title: 'Start-to-End App Guide',
    desc: 'Walks you step-by-step from Sign In → Recording → Calm Breathing → Results → Trends → Training ECHO.'
  },
  'home-menu': {
    title: 'Quick Menu',
    desc: 'Opens the side drawer to revisit the App Guide, jump to Trends, view your Doctor Summary, or switch accounts.'
  },
  'home-status': {
    title: 'ECHO Baseline Status',
    desc: 'Shows how many resting calibration recordings you have completed (at least 6 needed to train ECHO) or your latest rhythm status.'
  },
  'home-start-record': {
    title: 'Start Recording',
    desc: 'Opens the Recording selector so you can place your phone on your lower sternum and measure live BPM & heart vibrations.',
    step: 'Step 1 of 6'
  },
  'home-chip': {
    title: 'Quick Session Shortcut',
    desc: 'Jumps directly to matching recording protocols or the Calm breathing guide.'
  },

  // Record Browse & Player
  'browse-card': {
    title: 'Recording Protocol',
    desc: 'Tap any card to start a guided 60-second chest sensor recording for that state (Resting, Post-Activity, or Custom).'
  },
  'player-back': {
    title: 'Cancel & Go Back',
    desc: 'Stops the live sensor stream without saving and returns to the protocol list.'
  },
  'player-pause': {
    title: 'Pause / Resume',
    desc: 'Temporarily pauses the 60-second recording timer if you need to adjust your posture.'
  },
  'player-stop': {
    title: 'Finish & Analyze Now',
    desc: 'Stops recording early, computes your BPM, HRV, and signal quality, and opens the Result screen.'
  },

  // Calm Screen
  'calm-back': {
    title: 'Exit Calm',
    desc: 'Stops the resonant breathing guide and audio chimes immediately and returns to Record.'
  },
  'calm-sound': {
    title: 'Chime Sound Toggle',
    desc: 'Turns the gentle 432 Hz / 320 Hz inhale & exhale audio chimes on or off.'
  },
  'calm-record-now': {
    title: 'Record Your Heart Now',
    desc: 'Stops breathing mode and immediately starts a 60-second Resting heart recording while you are calm.'
  },

  // Result Screen
  'result-details': {
    title: 'Clinical & HRV Metrics',
    desc: 'Expands advanced heart rate variability metrics (RMSSD, pNN50, LF/HF ratio, respiration rate) and Poincaré plot.'
  },
  'result-save': {
    title: 'Save Recording',
    desc: 'Saves this recording to your cloud history and Trends chart (and stores sensor files for ECHO training).'
  },
  'result-again': {
    title: 'Record Again',
    desc: 'Starts another measurement if you want to double-check your reading.'
  },
  'result-share': {
    title: 'Share Summary with Doctor',
    desc: 'Opens your printable 30-Day Clinical Summary report with average BPM, HRV, and recent readings.'
  },

  // Trends Screen
  'trends-share': {
    title: 'Doctor Summary',
    desc: 'Generates a formatted 30-day report of your resting heart rate and HRV ready to print or save as PDF.'
  },
  'trends-seg': {
    title: 'Time Range Filter',
    desc: 'Switches the heart rate chart and statistics between the last 7 Days, 30 Days, or All recordings.'
  },
  'trends-delete': {
    title: 'Delete Recording',
    desc: 'Permanently removes this recording from both your device and the cloud database.'
  },

  // Profile Screen
  'profile-train': {
    title: 'Train My ECHO Model',
    desc: 'Trains your personal ECHO neural network on all your saved resting recordings (requires 6+ recordings) and shows what baseline ECHO learned.'
  },
  'profile-share': {
    title: '30-Day Doctor Summary',
    desc: 'Opens the printable clinical summary report for your physician.'
  },
  'profile-export': {
    title: 'Export Recordings (CSV)',
    desc: 'Downloads a CSV spreadsheet of all your recorded BPM, HRV, and quality metrics.'
  },
  'profile-researcher': {
    title: 'Researcher Mode',
    desc: 'Displays technical telemetry details such as sensor sampling rate (Hz), KL anomaly score, and placement confidence.'
  },
  'profile-logout': {
    title: 'Sign Out',
    desc: 'Logs out of this device. Your saved recordings remain safely stored in the cloud.'
  },

  // Share / Report Screen
  'share-print': {
    title: 'Print / Save PDF',
    desc: 'Opens your device print dialog so you can save the 30-Day Summary as a PDF or print it.'
  }
};

const START_TO_END_TOUR = [
  {
    screen: 'home',
    target: '#home-start-record-btn',
    title: 'Step 1: Start from Home',
    desc: 'Tap "Start Recording" on Home (or the Record tab below) whenever you want to measure your heart rate and chest vibrations.'
  },
  {
    screen: 'record-browse',
    target: '.browse-card',
    title: 'Step 2: Pick a Protocol',
    desc: 'Choose "Morning Check / Resting" while lying flat on your back, and place your phone flat on your lower sternum (center chest).'
  },
  {
    screen: 'calm',
    target: '#calm-record-now-btn',
    title: 'Step 3: Optional Calm Prep',
    desc: 'Opening the Calm tab auto-starts 2 minutes of 5.5 breaths/min breathing. Switching tabs stops it automatically, or tap "Record Your Heart Now".'
  },
  {
    screen: 'trends',
    target: '.trends-seg-btn',
    title: 'Step 4: Track Your Trends',
    desc: 'Every saved check appears in Trends. Filter by 7 Days, 30 Days, or All, tap any row for details, or tap ✕ to delete.'
  },
  {
    screen: 'profile',
    target: '#profile-train-btn',
    title: 'Step 5: Train ECHO Model',
    desc: 'Once you collect 6+ resting recordings (10–15 ideal), tap "Train My ECHO Model" here. ECHO learns your personal baseline and displays what it learned.'
  },
  {
    screen: 'share',
    target: '#share-print-btn',
    title: 'Step 6: Share with Doctor',
    desc: 'Generate and print/save a 30-Day Clinical Summary PDF anytime from Trends or Profile.'
  }
];

let _tourIndex = -1;

export function closeInfoBubble() {
  document.getElementById('info-bubble-backdrop')?.remove();
  document.getElementById('info-bubble-popover')?.remove();
  _tourIndex = -1;
}

export function showInfoBubble(anchorEl, info, { tourMode = false } = {}) {
  document.getElementById('info-bubble-backdrop')?.remove();
  document.getElementById('info-bubble-popover')?.remove();

  const root = document.getElementById('app-root') || document.body;

  const backdrop = document.createElement('div');
  backdrop.id = 'info-bubble-backdrop';
  backdrop.className = 'info-bubble-backdrop';
  backdrop.addEventListener('click', closeInfoBubble);

  const pop = document.createElement('div');
  pop.id = 'info-bubble-popover';
  pop.className = 'info-bubble-popover';
  pop.setAttribute('role', 'dialog');

  const badgeText = tourMode
    ? `Guide • ${_tourIndex + 1} of ${START_TO_END_TOUR.length}`
    : (info.step ? `ⓘ ${info.step}` : 'ⓘ Button Guide');

  pop.innerHTML = `
    <div class="info-bubble-arrow" id="info-bubble-arrow"></div>
    <div class="info-bubble-header">
      <span class="info-bubble-badge">${badgeText}</span>
      <button type="button" class="info-bubble-close" aria-label="Close guide">✕</button>
    </div>
    <div class="info-bubble-title">${info.title || 'Feature Info'}</div>
    <div class="info-bubble-desc">${info.desc || ''}</div>
    <div class="info-bubble-actions">
      ${tourMode && _tourIndex > 0 ? '<button type="button" class="info-bubble-sec" id="info-tour-prev">← Prev</button>' : ''}
      ${tourMode && _tourIndex < START_TO_END_TOUR.length - 1
        ? '<button type="button" class="info-bubble-pri" id="info-tour-next">Next Step →</button>'
        : '<button type="button" class="info-bubble-pri" id="info-bubble-ok">Got it</button>'}
    </div>
  `;

  root.appendChild(backdrop);
  root.appendChild(pop);

  pop.querySelector('.info-bubble-close')?.addEventListener('click', closeInfoBubble);
  pop.querySelector('#info-bubble-ok')?.addEventListener('click', closeInfoBubble);
  pop.querySelector('#info-tour-prev')?.addEventListener('click', () => runTourStep(_tourIndex - 1));
  pop.querySelector('#info-tour-next')?.addEventListener('click', () => runTourStep(_tourIndex + 1));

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

function runTourStep(idx) {
  if (idx < 0 || idx >= START_TO_END_TOUR.length) {
    closeInfoBubble();
    return;
  }
  _tourIndex = idx;
  const step = START_TO_END_TOUR[idx];
  navigateTo(step.screen);
  setTimeout(() => {
    const target = document.querySelector(step.target);
    showInfoBubble(target, step, { tourMode: true });
  }, 160);
}

export function startGuidedTour() {
  runTourStep(0);
}

function makeInfoBadge(infoKey, { dark = false, corner = false } = {}) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = `info-i-btn${dark ? ' dark' : ''}${corner ? ' corner' : ''}`;
  btn.dataset.infoKey = infoKey;
  btn.setAttribute('aria-label', 'Show button guide');
  btn.textContent = 'i';
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    const info = INFO_REGISTRY[infoKey];
    if (info) showInfoBubble(btn, info);
  });
  return btn;
}

const SELECTOR_MAPPINGS = [
  // Bottom Nav Tabs
  { sel: '.nav-item-btn[data-target="home"]', key: 'nav-home', corner: true },
  { sel: '.nav-item-btn[data-target="record-browse"]', key: 'nav-record', corner: true },
  { sel: '.nav-item-btn[data-target="calm"]', key: 'nav-calm', corner: true },
  { sel: '.nav-item-btn[data-target="trends"]', key: 'nav-trends', corner: true },
  { sel: '.nav-item-btn[data-target="profile"]', key: 'nav-profile', corner: true },

  // Auth & Onboarding
  { sel: '#auth-tab-login', key: 'auth-login-tab', after: true },
  { sel: '#auth-tab-register', key: 'auth-register-tab', after: true },
  { sel: '#auth-submit-btn', key: 'auth-submit', after: true },
  { sel: '#onboard-start-btn', key: 'onboarding-start', after: true },

  // Home
  { sel: '#home-tour-btn', key: 'home-tour', after: true, dark: true },
  { sel: '#home-menu-btn', key: 'home-menu', corner: true, dark: true },
  { sel: '#home-status-pill', key: 'home-status', after: true, dark: true },
  { sel: '#home-start-record-btn', key: 'home-start-record', after: true, dark: true },

  // Record Browse & Player
  { sel: '.browse-card', key: 'browse-card', corner: true, dark: true, all: true },
  { sel: '#player-back-btn', key: 'player-back', corner: true, dark: true },
  { sel: '#player-pause-btn', key: 'player-pause', corner: true, dark: true },
  { sel: '#player-stop-btn', key: 'player-stop', corner: true, dark: true },

  // Calm
  { sel: '#calm-back-btn', key: 'calm-back', corner: true, dark: true },
  { sel: '#calm-sound-btn', key: 'calm-sound', corner: true, dark: true },
  { sel: '#calm-record-now-btn', key: 'calm-record-now', after: true, dark: true },

  // Result
  { sel: '#res-toggle-details', key: 'result-details', after: true },
  { sel: '#res-save-btn', key: 'result-save', after: true },
  { sel: '#res-again-btn', key: 'result-again', after: true },
  { sel: '#res-share-btn', key: 'result-share', after: true },

  // Trends
  { sel: '#trends-share-btn', key: 'trends-share', after: true },
  { sel: '.trends-seg-btn[data-period="7"]', key: 'trends-seg', after: true },
  { sel: '.delete-rec-btn', key: 'trends-delete', after: true, firstOnly: true },

  // Profile
  { sel: '#profile-train-btn', key: 'profile-train', after: true },
  { sel: '#profile-goto-share-btn', key: 'profile-share', after: true },
  { sel: '#profile-export-csv-btn', key: 'profile-export', after: true },
  { sel: '#researcher-toggle', key: 'profile-researcher', after: true },
  { sel: '#profile-logout-btn', key: 'profile-logout', after: true },

  // Share
  { sel: '#share-print-btn', key: 'share-print', after: true }
];

export function attachInfoBadges() {
  for (const m of SELECTOR_MAPPINGS) {
    const els = m.all ? document.querySelectorAll(m.sel) : [document.querySelector(m.sel)].filter(Boolean);
    for (const el of els) {
      if (!el || el.dataset.infoAttached === '1') continue;
      el.dataset.infoAttached = '1';

      if (m.corner) {
        const cs = window.getComputedStyle(el);
        if (cs.position === 'static') el.style.position = 'relative';
        el.appendChild(makeInfoBadge(m.key, { dark: !!m.dark, corner: true }));
      } else if (m.after && el.parentElement) {
        // Wrap or insert cleanly inline next to button without breaking flex layouts
        const badge = makeInfoBadge(m.key, { dark: !!m.dark, corner: false });
        if (el.tagName === 'BUTTON' && el.parentElement.classList.contains('hero-actions')) {
          el.appendChild(badge);
        } else if (el.tagName === 'BUTTON' || el.tagName === 'INPUT') {
          // Place inside button's right edge if full-width pill, else next to it
          const w = el.getBoundingClientRect().width;
          if (w > 180 && el.tagName === 'BUTTON') {
            el.appendChild(badge);
          } else {
            el.insertAdjacentElement('afterend', badge);
          }
        } else {
          el.insertAdjacentElement('afterend', badge);
        }
      }
      if (m.firstOnly) break;
    }
  }
}

let _observer = null;

export function initInfoGuide() {
  attachInfoBadges();

  // Wire Start-to-End Tour button if present
  document.addEventListener('click', (e) => {
    const tourBtn = e.target.closest('#home-tour-btn, #drawer-tour-btn');
    if (tourBtn) {
      e.preventDefault();
      document.getElementById('home-slide-menu')?.classList.remove('active');
      document.getElementById('home-drawer-backdrop')?.classList.remove('active');
      startGuidedTour();
    }
  });

  if (_observer) _observer.disconnect();
  const main = document.getElementById('app-root') || document.body;
  _observer = new MutationObserver(() => {
    attachInfoBadges();
  });
  _observer.observe(main, { childList: true, subtree: true });
}
