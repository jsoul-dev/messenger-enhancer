import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, it } from 'node:test';
import { GIST_FILENAME, LEGACY_GIST_FILENAME } from '@/const';
import { findFavoriteGifByUrl, normalizeGifUrl } from '@/features/favoriteGifs';
import { hooks } from '@/state/hooks';
import { normalizeCloud, normalizeSettings, state } from '@/state/store';
import { cloudPull, cloudPush } from '@/utils/cloudSync';
import {
  cleanThreadTitle,
  displayNameOf,
  isMessengerMediaPath,
  isMessengerPath,
  parseThreadId,
} from '@/utils/messengerDom';
import { __resetGmMock, __setGmXhrHandler } from './gm-mock.mjs';

describe('Messenger URL & title helpers', () => {
  it('parses regular, E2EE, community root, and community channel thread IDs', () => {
    assert.equal(parseThreadId('/messages/t/1234567890/'), '1234567890');
    assert.equal(
      parseThreadId('https://www.facebook.com/messages/e2ee/t/9876543210/?ref=notif'),
      '9876543210',
    );
    assert.equal(parseThreadId('/messages/c/555555/'), 'c:555555');
    assert.equal(parseThreadId('/messages/c/555555/t/777777/'), '777777');
    assert.equal(parseThreadId('/messages/requests/'), null);
    assert.equal(parseThreadId('/profile.php?id=1'), null);
    assert.equal(parseThreadId(null), null);
    assert.equal(parseThreadId(''), null);
  });

  it('recognizes Messenger and Messenger media paths', () => {
    assert.equal(isMessengerPath('/messages/t/123'), true);
    assert.equal(isMessengerPath('/messenger_media/?attachment_id=9'), true);
    assert.equal(isMessengerMediaPath('/messenger_media/?attachment_id=9'), true);
    assert.equal(isMessengerMediaPath('/messages/t/123'), false);
    assert.equal(isMessengerPath('/groups/123'), false);
  });

  it('cleans thread titles and resolves chat aliases via displayNameOf', () => {
    assert.equal(cleanThreadTitle('Conversation titled   Project   Alpha  '), 'Project Alpha');
    assert.equal(cleanThreadTitle('  Jane Doe  '), 'Jane Doe');
    assert.equal(cleanThreadTitle(''), '');

    state.aliases = {
      '101': { alias: 'Team Lead', orig: 'Alex', href: '/messages/t/101/' },
    };
    assert.equal(displayNameOf('101', 'Alex'), 'Team Lead');
    assert.equal(displayNameOf('999', 'Alex'), 'Alex');
    assert.equal(displayNameOf(null, ''), 'Chat');
    state.aliases = {};
  });
});

describe('favorite GIF URL normalization & deduplication', () => {
  const origLocation = globalThis.location;

  beforeEach(() => {
    Object.defineProperty(globalThis, 'location', {
      value: { origin: 'https://www.facebook.com', pathname: '/messages/t/1' },
      configurable: true,
    });
    state.favoriteGifs = [];
  });

  afterEach(() => {
    if (origLocation === undefined) {
      delete (globalThis as Record<string, unknown>).location;
    } else {
      Object.defineProperty(globalThis, 'location', { value: origLocation, configurable: true });
    }
  });

  it('normalizes GIPHY media/page URLs and unwraps Facebook safe_image.php proxies', () => {
    assert.equal(normalizeGifUrl(''), null);
    assert.equal(normalizeGifUrl('javascript:alert(1)'), null);

    assert.deepEqual(
      normalizeGifUrl('https://media3.giphy.com/media/v1.Y2lkPTc5/AbCdEf123456/200w.webp'),
      {
        url: 'https://media.giphy.com/media/AbCdEf123456/giphy.gif',
        previewUrl: 'https://media.giphy.com/media/AbCdEf123456/200w.gif',
      },
    );

    assert.deepEqual(normalizeGifUrl('https://giphy.com/gifs/happy-dance-ZzYyXx9876'), {
      url: 'https://media.giphy.com/media/ZzYyXx9876/giphy.gif',
      previewUrl: 'https://media.giphy.com/media/ZzYyXx9876/200w.gif',
    });

    const wrapped =
      'https://external.xx.fbcdn.net/safe_image.php?url=' +
      encodeURIComponent('https://i.giphy.com/media/QwErTy4567/giphy.mp4');
    assert.deepEqual(normalizeGifUrl(wrapped), {
      url: 'https://media.giphy.com/media/QwErTy4567/giphy.gif',
      previewUrl: 'https://media.giphy.com/media/QwErTy4567/200w.gif',
    });
  });

  it('matches duplicate GIFs across volatile fbcdn query tokens and GIPHY URL variants', () => {
    state.favoriteGifs = [
      {
        id: 'gif_fb',
        url: 'https://scontent.xx.fbcdn.net/v/t1.15752-9/anim.gif?oh=aaa&oe=111',
        previewUrl: 'https://scontent.xx.fbcdn.net/v/t1.15752-9/anim.gif?oh=aaa&oe=111',
        label: 'FB',
        addedAt: 1,
      },
      {
        id: 'gif_giphy',
        url: 'https://media.giphy.com/media/AbCdEf123456/giphy.gif',
        previewUrl: 'https://media.giphy.com/media/AbCdEf123456/200w.gif',
        label: 'GIPHY',
        addedAt: 2,
      },
    ];

    assert.equal(
      findFavoriteGifByUrl('https://scontent.xx.fbcdn.net/v/t1.15752-9/anim.gif?oh=zzz&oe=999')?.id,
      'gif_fb',
    );
    assert.equal(
      findFavoriteGifByUrl('https://giphy.com/gifs/reaction-AbCdEf123456')?.id,
      'gif_giphy',
    );
    assert.equal(findFavoriteGifByUrl('https://media.tenor.com/other/unmatched.gif'), undefined);
  });
});

describe('GitHub Gist cloud sync', () => {
  const origApplyAll = hooks.applyAll;
  const origRefreshDrawer = hooks.refreshDrawer;
  let applyAllCalls = 0;
  let refreshDrawerCalls = 0;

  beforeEach(() => {
    __resetGmMock();
    applyAllCalls = 0;
    refreshDrawerCalls = 0;
    hooks.applyAll = () => {
      applyAllCalls++;
    };
    hooks.refreshDrawer = () => {
      refreshDrawerCalls++;
    };
    state.settings = normalizeSettings({});
    state.pins = [];
    state.cloud = normalizeCloud({});
  });

  afterEach(() => {
    hooks.applyAll = origApplyAll;
    hooks.refreshDrawer = origRefreshDrawer;
  });

  it('creates a new private Gist via POST and updates existing Gists via PATCH', async () => {
    assert.equal(await cloudPush(true), false);

    const requests: Array<{ method: string; url: string; body: Record<string, unknown> }> = [];
    __setGmXhrHandler((details: { method: string; url: string; data?: string }) => {
      requests.push({
        method: details.method,
        url: details.url,
        body: JSON.parse(details.data || '{}'),
      });
      return { status: 201, json: { id: 'gist_new_123' } };
    });

    state.cloud.gistToken = 'ghp_test_token';
    assert.equal(await cloudPush(true), true);
    assert.equal(requests.length, 1);
    assert.equal(requests[0].method, 'POST');
    assert.equal(requests[0].url, 'https://api.github.com/gists');
    assert.equal(requests[0].body.public, false);
    assert.ok(GIST_FILENAME in (requests[0].body.files as Record<string, unknown>));
    assert.equal(state.cloud.gistId, 'gist_new_123');
    assert.equal(state.cloud.provider, 'gist');

    // Second push updates via PATCH without re-sending public:false
    assert.equal(await cloudPush(true), true);
    assert.equal(requests.length, 2);
    assert.equal(requests[1].method, 'PATCH');
    assert.equal(requests[1].url, 'https://api.github.com/gists/gist_new_123');
    assert.equal('public' in requests[1].body, false);
    assert.equal(refreshDrawerCalls, 2);
  });

  it('pulls settings from both current and legacy Gist filenames and handles errors', async () => {
    assert.equal(await cloudPull(true), false);

    state.cloud.gistToken = 'ghp_test_token';
    state.cloud.gistId = 'gist_existing';

    __setGmXhrHandler(() => ({
      status: 200,
      json: {
        files: {
          [LEGACY_GIST_FILENAME]: {
            content: JSON.stringify({
              settings: { theme: 'amberDusk', messageFontSize: 17 },
              pins: [{ id: '777', name: 'Synced Chat' }],
            }),
          },
        },
      },
    }));

    assert.equal(await cloudPull(true), true);
    assert.equal(state.settings.theme, 'amberDusk');
    assert.equal(state.settings.messageFontSize, 17);
    assert.equal(state.pins[0].id, '777');
    assert.equal(applyAllCalls, 1);
    assert.equal(refreshDrawerCalls, 1);

    // HTTP failure returns false and records error message
    __setGmXhrHandler(() => ({ status: 404, responseText: 'Not Found' }));
    assert.equal(await cloudPull(true), false);
    assert.match(state.cloud.lastSyncMsg, /HTTP 404/);
  });
});
