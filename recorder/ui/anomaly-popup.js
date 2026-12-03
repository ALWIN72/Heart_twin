/**
 * ui/anomaly-popup.js - Anomaly Alert Popup Notification
 * Displays an immediate modal popup (via global bottom sheet) when a
 * recording exceeds the Personal Heart Twin KL-divergence threshold,
 * deviates from baseline, or falls into a critical BPM zone.
 */

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function detectAnomaly({ analysisResult = {}, serverScoreResult = {} } = {}) {
  const bpm = Math.round(analysisResult.hr || 0);
  const verdict = String(analysisResult.verdict || '');
  const score =
    typeof serverScoreResult?.score === 'number'
      ? serverScoreResult.score
      : typeof analysisResult.serverScore === 'number'
        ? analysisResult.serverScore
        : null;
  const threshold =
    typeof serverScoreResult?.threshold === 'number'
      ? serverScoreResult.threshold
      : typeof analysisResult.serverThreshold === 'number'
        ? analysisResult.serverThreshold
        : 0.05;
  const serverAlert = serverScoreResult?.alert || analysisResult.serverAlert || '';

  const klExceeded = score !== null && score > threshold;
  const verdictFlagged = verdict.includes('Different');
  const warningAlert = /^WARNING/i.test(String(serverAlert));
  const criticalBpm = bpm > 0 && (bpm < 40 || bpm > 120);

  return {
    isAnomaly: klExceeded || verdictFlagged || warningAlert || criticalBpm,
    klExceeded,
    verdictFlagged,
    warningAlert,
    criticalBpm,
    bpm,
    score,
    threshold,
    serverAlert: String(serverAlert || ''),
    verdict,
  };
}

export function showAnomalyAlertPopup(
  { analysisResult = {}, serverScoreResult = {}, context = 'Resting' } = {},
  { onShare, onRecheck, onDismiss } = {}
) {
  const info = detectAnomaly({ analysisResult, serverScoreResult });
  if (!info.isAnomaly) return false;

  // Haptic alert on supported mobile devices
  try {
    if (navigator.vibrate) navigator.vibrate([180, 90, 180]);
  } catch (_) {}

  // Optional native browser notification when already permitted
  try {
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      const bodyText = info.warningAlert
        ? info.serverAlert
        : `Cardiac pattern deviated from your baseline (${info.bpm} bpm${info.score !== null ? `, KL ${info.score.toFixed(4)}` : ''}).`;
      new Notification('ECHO — Cardiac Anomaly Alert', { body: bodyText });
    }
  } catch (_) {}

  const title = info.criticalBpm && info.bpm > 150
    ? 'Dangerously High Heart Rate'
    : info.criticalBpm && info.bpm < 40
      ? 'Critically Low Heart Rate'
      : 'Cardiac Anomaly Detected';

  let detailMessage = '';
  if (info.warningAlert) {
    detailMessage = info.serverAlert;
  } else if (info.klExceeded) {
    detailMessage = `Your recording's KL-divergence score (${info.score.toFixed(4)}) exceeded your personal baseline threshold (${info.threshold.toFixed(3)}), indicating a noticeable shift in cardiac motion.`;
  } else if (info.criticalBpm) {
    detailMessage = `Your measured heart rate (${info.bpm} bpm during ${context}) is outside the safe resting zone. Please sit calmly, recheck, or consult a clinician if symptoms persist.`;
  } else {
    detailMessage = 'Your cardiac rhythm pattern differs noticeably from your personal baseline. Consider resting and taking a follow-up check.';
  }

  const scoreStr = info.score !== null ? info.score.toFixed(4) : 'N/A';
  const threshStr = info.threshold.toFixed(3);

  const html = `
    <div style="padding: 8px 4px 12px 4px; text-align:center;">
      <div style="width:58px; height:58px; border-radius:50%; background:rgba(239,68,68,0.14); color:#DC2626; display:inline-flex; align-items:center; justify-content:center; font-size:26px; margin-bottom:12px; border:1px solid rgba(239,68,68,0.28);">
        ⚠️
      </div>

      <div style="display:inline-block; padding:4px 12px; border-radius:999px; background:rgba(239,68,68,0.12); color:#DC2626; font-size:11px; font-weight:700; letter-spacing:0.04em; text-transform:uppercase; margin-bottom:8px;">
        Anomaly Alert • ${escapeHtml(context)}
      </div>

      <h3 style="font-size:20px; font-weight:800; color:var(--ink, #111827); margin:0 0 8px 0;">
        ${escapeHtml(title)}
      </h3>

      <p style="font-size:13.5px; color:var(--muted, #4B5563); line-height:1.5; margin:0 0 16px 0;">
        ${escapeHtml(detailMessage)}
      </p>

      <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:8px; margin-bottom:18px;">
        <div style="background:var(--bg-sunken, #F3F4F6); border-radius:16px; padding:10px 6px;">
          <div style="font-size:10.5px; color:var(--muted, #6B7280); font-weight:600;">KL Score</div>
          <div style="font-size:16px; font-weight:800; color:#DC2626; margin-top:2px;">${scoreStr}</div>
        </div>
        <div style="background:var(--bg-sunken, #F3F4F6); border-radius:16px; padding:10px 6px;">
          <div style="font-size:10.5px; color:var(--muted, #6B7280); font-weight:600;">Threshold</div>
          <div style="font-size:16px; font-weight:800; color:var(--ink, #111827); margin-top:2px;">${threshStr}</div>
        </div>
        <div style="background:var(--bg-sunken, #F3F4F6); border-radius:16px; padding:10px 6px;">
          <div style="font-size:10.5px; color:var(--muted, #6B7280); font-weight:600;">Heart Rate</div>
          <div style="font-size:16px; font-weight:800; color:var(--accent-orange, #FF5A1F); margin-top:2px;">${info.bpm || '--'} bpm</div>
        </div>
      </div>

      <div style="display:flex; flex-direction:column; gap:10px;">
        <button id="anomaly-popup-share-btn" style="width:100%; padding:13px 16px; border-radius:999px; border:none; background:#DC2626; color:#FFFFFF; font-size:14px; font-weight:700; cursor:pointer;">
          Share Summary with Doctor →
        </button>
        <button id="anomaly-popup-recheck-btn" style="width:100%; padding:12px 16px; border-radius:999px; border:1px solid var(--border-strong, #D1D5DB); background:#FFFFFF; color:var(--ink, #111827); font-size:14px; font-weight:700; cursor:pointer;">
          Rest &amp; Recheck
        </button>
        <button id="anomaly-popup-dismiss-btn" style="width:100%; padding:10px; border:none; background:transparent; color:var(--muted, #6B7280); font-size:13.5px; font-weight:600; cursor:pointer;">
          Acknowledge &amp; Dismiss
        </button>
      </div>
    </div>
  `;

  if (typeof window.openBottomSheet === 'function') {
    window.openBottomSheet(
      html,
      (contentEl) => {
        contentEl?.querySelector('#anomaly-popup-share-btn')?.addEventListener('click', () => {
          window.closeBottomSheet?.();
          onShare?.();
        });
        contentEl?.querySelector('#anomaly-popup-recheck-btn')?.addEventListener('click', () => {
          window.closeBottomSheet?.();
          onRecheck?.();
        });
        contentEl?.querySelector('#anomaly-popup-dismiss-btn')?.addEventListener('click', () => {
          window.closeBottomSheet?.();
          onDismiss?.();
        });
      },
      () => {
        onDismiss?.();
      }
    );
    return true;
  }

  return false;
}

