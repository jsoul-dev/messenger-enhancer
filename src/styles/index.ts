import { GM_addStyle } from '$';
import bulkUnsendCss from './bulk-unsend.css?inline';
import controlsCss from './controls.css?inline';
import drawerCss from './drawer.css?inline';
import favoriteGifsCss from './favorite-gifs.css?inline';
import formatterCss from './formatter.css?inline';
import layoutCss from './layout.css?inline';
import messageActionsCss from './message-actions.css?inline';
import pinsCss from './pins.css?inline';
import productivityCss from './productivity.css?inline';
import themeCss from './theme.css?inline';

const FULL_CSS = [
  themeCss,
  pinsCss,
  layoutCss,
  controlsCss,
  drawerCss,
  productivityCss,
  formatterCss,
  bulkUnsendCss,
  messageActionsCss,
  favoriteGifsCss,
].join('\n');

export function injectStyles(): void {
  if (typeof GM_addStyle === 'function') {
    GM_addStyle(FULL_CSS);
  } else {
    const style = document.createElement('style');
    style.textContent = FULL_CSS;
    (document.head || document.documentElement).append(style);
  }
}
