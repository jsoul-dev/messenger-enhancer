import { state } from '@/state/store';
import { onMessages } from '@/utils/messengerDom';

function isMessageMine(el: Element): boolean {
  const lbl = el.getAttribute('aria-label') || '';
  if (/,\s*You:/i.test(lbl)) return true;
  if (el.querySelector('[role="button"][aria-label^="More actions for your message"]')) return true;
  // Right-aligned check fallback for messages whose aria-label lacks "You:"
  const log = el.closest('[role="log"]');
  if (log) {
    const lr = log.getBoundingClientRect();
    const bubble = el.querySelector<HTMLElement>('[dir="auto"]')?.parentElement;
    if (bubble && lr.width > 200) {
      const br = bubble.getBoundingClientRect();
      const distLeft = br.left - lr.left;
      const distRight = lr.right - br.right;
      if (br.width > 0 && distRight < distLeft - 40) return true;
    }
  }
  return false;
}

function hasVisibleBackground(el: HTMLElement): boolean {
  const inlineBg = el.style.backgroundColor || el.style.backgroundImage || el.style.background;
  if (inlineBg && inlineBg !== 'none' && inlineBg !== 'transparent' && inlineBg !== 'initial') {
    return true;
  }
  const cs = getComputedStyle(el);
  if (cs.backgroundImage && cs.backgroundImage !== 'none') return true;
  if (
    cs.backgroundColor &&
    cs.backgroundColor !== 'rgba(0, 0, 0, 0)' &&
    cs.backgroundColor !== 'transparent'
  ) {
    return true;
  }
  return false;
}

export function syncChatThemeOverride(): void {
  if (!onMessages() || !state.settings.enabled || state.settings.chatThemeOverride === 'off') {
    return;
  }

  const chatCard = document.querySelector<HTMLElement>('[data-mg="chat-card"]');
  if (!chatCard) return;

  const cardRect = chatCard.getBoundingClientRect();
  const log = chatCard.querySelector<HTMLElement>('[role="log"]');
  const hdr = chatCard.querySelector<HTMLElement>('[data-mg="chat-header"]');
  const pinnedBanner = chatCard.querySelector<HTMLElement>('[data-mg="pinned-banner"]');
  const composer =
    chatCard.querySelector<HTMLElement>('[role="region"][aria-label="Thread composer"]') ||
    chatCard
      .querySelector<HTMLElement>('[role="textbox"][contenteditable="true"]')
      ?.closest<HTMLElement>('[role="region"]') ||
    null;

  // 1. Neutralize custom themed surface colors/gradients on chatCard, header, banner, composer & log ancestors
  const surfaceTargets = new Set<HTMLElement>([chatCard]);
  if (hdr) {
    surfaceTargets.add(hdr);
    for (let p = hdr.parentElement; p && p !== chatCard; p = p.parentElement) surfaceTargets.add(p);
  }
  if (pinnedBanner) surfaceTargets.add(pinnedBanner);
  if (composer) {
    surfaceTargets.add(composer);
    for (let p = composer.parentElement; p && p !== chatCard; p = p.parentElement) {
      surfaceTargets.add(p);
    }
  }
  if (log) {
    surfaceTargets.add(log);
    for (let p = log.parentElement; p && p !== chatCard; p = p.parentElement) surfaceTargets.add(p);
  }
  for (const el of surfaceTargets) {
    if (el.dataset.mgThemeSurface !== '1') el.dataset.mgThemeSurface = '1';
  }

  // 2. Hide full-bleed custom chat wallpaper images / gradient backdrop layers inside chatCard
  if (cardRect.width > 200 && cardRect.height > 200) {
    for (const el of chatCard.querySelectorAll<HTMLElement>('img, div')) {
      if (
        (log && log.contains(el)) ||
        (hdr && hdr.contains(el)) ||
        (composer && composer.contains(el)) ||
        el.contains(log) ||
        el.contains(hdr) ||
        el.contains(composer)
      ) {
        continue;
      }
      if (el.dataset.mgThemeBg === '1') continue;

      const r = el.getBoundingClientRect();
      if (r.width < cardRect.width * 0.6 || r.height < cardRect.height * 0.5) continue;

      if (el.tagName === 'IMG') {
        el.dataset.mgThemeBg = '1';
      } else {
        const cs = getComputedStyle(el);
        if (
          (cs.position === 'absolute' || cs.position === 'fixed') &&
          ((cs.backgroundImage && cs.backgroundImage !== 'none') ||
            (cs.backgroundColor &&
              cs.backgroundColor !== 'rgba(0, 0, 0, 0)' &&
              cs.backgroundColor !== 'transparent'))
        ) {
          el.dataset.mgThemeBg = '1';
        }
      }
    }
  }

  // 3. Tag outgoing & incoming message text bubbles so custom theme colors/gradients are cleanly overridden
  if (log) {
    for (const msg of log.querySelectorAll<HTMLElement>('[aria-roledescription="message"]')) {
      const mine = isMessageMine(msg);
      const textNodes = msg.querySelectorAll<HTMLElement>('[dir="auto"]');
      for (const tn of textNodes) {
        // Walk up from [dir="auto"] to find the colored bubble container inside this message
        let cur: HTMLElement | null = tn;
        let bubble: HTMLElement | null = null;
        let hops = 0;
        while (cur && cur !== msg && hops < 6) {
          if (hasVisibleBackground(cur)) {
            bubble = cur;
            break;
          }
          cur = cur.parentElement;
          hops++;
        }
        if (!bubble) continue;
        // Skip media/link-preview cards that hold large images or videos
        if (bubble.querySelector('video, img[width], img[height]')) {
          const bigImg = [...bubble.querySelectorAll('img')].some(
            (im) => im.getBoundingClientRect().width > 36,
          );
          if (bigImg) continue;
        }
        if (mine) {
          if (bubble.dataset.mgOutBubble !== '1') bubble.dataset.mgOutBubble = '1';
          if (bubble.dataset.mgInBubble) delete bubble.dataset.mgInBubble;
        } else {
          if (bubble.dataset.mgInBubble !== '1') bubble.dataset.mgInBubble = '1';
          if (bubble.dataset.mgOutBubble) delete bubble.dataset.mgOutBubble;
        }
      }
    }
  }
}
