import assert from 'node:assert/strict';
import { beforeEach, describe, it } from 'node:test';
import { DEFAULT_SETTINGS, UNICODE_FONT_DEFS } from '@/const';
import { state } from '@/state/store';
import {
  applyCombinedAutoFormat,
  applyFormatStyle,
  applyUnicodeFont,
  clearUnicodeFont,
  getActiveAutoFormatSummary,
  isBareSlashCommand,
  splitLeadingSlashCommand,
} from '@/utils/markdown';

describe('Unicode font conversion', () => {
  it('round-trips every configured Unicode font back to plain ASCII losslessly', () => {
    const sample = 'Hello World 0123456789! CHNPQRZ h';

    for (const def of UNICODE_FONT_DEFS) {
      const styled = applyUnicodeFont(sample, def.id);
      assert.notEqual(styled, sample, `Expected ${def.id} to transform sample text`);
      assert.equal(clearUnicodeFont(styled), sample, `Expected ${def.id} to round-trip cleanly`);
      assert.equal(applyUnicodeFont(styled, 'font_plain'), sample);
    }
  });

  it('maps Unicode exception glyphs accurately (Planck h, double-struck letters, bubble digits)', () => {
    assert.equal(applyUnicodeFont('h', 'font_serif_italic'), '\u210E');
    assert.equal(
      applyUnicodeFont('CHNPQRZ', 'font_double'),
      '\u2102\u210D\u2115\u2119\u211A\u211D\u2124',
    );
    assert.equal(applyUnicodeFont('0123456789', 'font_bubble'), '⓪①②③④⑤⑥⑦⑧⑨');
  });

  it('switches cleanly between Unicode fonts without double-mapping or corrupting text', () => {
    const bold = applyUnicodeFont('Messenger 42', 'font_sans_bold');
    const fullwidth = applyUnicodeFont(bold, 'font_fullwidth');
    assert.equal(fullwidth, applyUnicodeFont('Messenger 42', 'font_fullwidth'));
    assert.equal(clearUnicodeFont(fullwidth), 'Messenger 42');
  });

  it('preserves URLs untouched while styling surrounding text', () => {
    const input = 'Check https://example.com/Path?a=1 and www.facebook.com/messages now!';
    const styled = applyUnicodeFont(input, 'font_sans_bold');
    assert.ok(styled.includes('https://example.com/Path?a=1'));
    assert.ok(styled.includes('www.facebook.com/messages'));
    assert.notEqual(styled, input);
    assert.equal(clearUnicodeFont(styled), input);
  });

  it('returns input unchanged for unknown font IDs', () => {
    assert.equal(applyUnicodeFont('Hello', 'font_unknown'), 'Hello');
  });
});

describe('Messenger Markdown formatting', () => {
  it('applies inline styles and preserves leading/trailing whitespace outside markers', () => {
    assert.equal(applyFormatStyle('hello', 'md_bold'), '*hello*');
    assert.equal(applyFormatStyle('hello', 'md_italic'), '_hello_');
    assert.equal(applyFormatStyle('hello', 'md_strike'), '~hello~');
    assert.equal(applyFormatStyle('hello', 'md_mono'), '`hello`');
    assert.equal(applyFormatStyle('  hello  ', 'md_bold'), '  *hello*  ');
    assert.equal(applyFormatStyle('   ', 'md_bold'), '   ');
  });

  it('enforces Messenger canonical nesting precedence (~ outermost, then *, then _ innermost)', () => {
    const boldThenItalic = applyFormatStyle(applyFormatStyle('text', 'md_bold'), 'md_italic');
    const italicThenBold = applyFormatStyle(applyFormatStyle('text', 'md_italic'), 'md_bold');
    assert.equal(boldThenItalic, '*_text_*');
    assert.equal(italicThenBold, '*_text_*');

    const allThree = applyFormatStyle(italicThenBold, 'md_strike');
    assert.equal(allThree, '~*_text_*~');

    const strikeFirst = applyFormatStyle(
      applyFormatStyle(applyFormatStyle('text', 'md_strike'), 'md_italic'),
      'md_bold',
    );
    assert.equal(strikeFirst, '~*_text_*~');
  });

  it('toggles styles off interactively but stays idempotent during auto-send', () => {
    assert.equal(applyFormatStyle('*hello*', 'md_bold', false), 'hello');
    assert.equal(applyFormatStyle('~*_hello_*~', 'md_bold', false), '~_hello_~');
    assert.equal(applyFormatStyle('`hello`', 'md_mono', false), 'hello');
    assert.equal(applyFormatStyle('```\nhello\n```', 'md_code', false), 'hello');

    assert.equal(applyFormatStyle('*hello*', 'md_bold', true), '*hello*');
    assert.equal(applyFormatStyle('`hello`', 'md_mono', true), '`hello`');
    assert.equal(applyFormatStyle('```\nhello\n```', 'md_code', true), '```\nhello\n```');
  });

  it('treats monospace and code blocks as exclusive with inline wrappers', () => {
    assert.equal(applyFormatStyle('~*_hello_*~', 'md_mono'), '`hello`');
    assert.equal(applyFormatStyle('`hello`', 'md_bold'), '*hello*');
    assert.equal(applyFormatStyle('~*_hello_*~', 'md_code'), '```\nhello\n```');
    assert.equal(applyFormatStyle('```\nline 1\nline 2\n```', 'md_italic'), '_line 1_\n_line 2_');
  });

  it('wraps each non-empty line independently for multi-line inline formatting', () => {
    assert.equal(applyFormatStyle('  first\n\n  second  ', 'md_bold'), '  *first*\n\n  *second*  ');
  });

  it('does not corrupt pure URL messages on auto-send', () => {
    assert.equal(
      applyFormatStyle('https://example.com/test', 'md_bold', true),
      'https://example.com/test',
    );
    assert.equal(
      applyFormatStyle('www.example.com/test', 'md_italic', true),
      'www.example.com/test',
    );
  });
});

describe('slash commands & combined auto-format', () => {
  beforeEach(() => {
    state.settings = { ...DEFAULT_SETTINGS, autoFormatMd: '', autoFormatFont: '' };
  });

  it('detects bare slash commands and splits leading slash commands accurately', () => {
    assert.equal(isBareSlashCommand('/silent'), true);
    assert.equal(isBareSlashCommand('  /shrug  '), true);
    assert.equal(isBareSlashCommand('/'), true);
    assert.equal(isBareSlashCommand('/silent hello'), false);
    assert.equal(isBareSlashCommand('hello /silent'), false);
    assert.equal(isBareSlashCommand(''), false);

    assert.deepEqual(splitLeadingSlashCommand('/silent hello world'), {
      prefix: '/silent ',
      body: 'hello world',
    });
    assert.deepEqual(splitLeadingSlashCommand('  /silent\tline1\nline2'), {
      prefix: '  /silent\t',
      body: 'line1\nline2',
    });
    assert.equal(splitLeadingSlashCommand('/silent   '), null);
    assert.equal(splitLeadingSlashCommand('plain message'), null);
  });

  it('combines Unicode font first and Markdown second while preserving slash commands', () => {
    state.settings.autoFormatFont = 'font_sans_bold';
    state.settings.autoFormatMd = 'md_italic';

    const styledHello = applyUnicodeFont('hello', 'font_sans_bold');
    assert.equal(applyCombinedAutoFormat('hello', true), `_${styledHello}_`);
    assert.equal(applyCombinedAutoFormat('/silent', true), '/silent');
    assert.equal(applyCombinedAutoFormat('/silent hello', true), `/silent _${styledHello}_`);
  });

  it('builds a human-readable auto-format summary', () => {
    assert.equal(getActiveAutoFormatSummary(), 'None selected');

    state.settings.autoFormatMd = 'md_bold';
    assert.equal(getActiveAutoFormatSummary(), 'Bold');

    state.settings.autoFormatFont = 'font_sans_bold';
    assert.equal(
      getActiveAutoFormatSummary(),
      `Bold + ${applyUnicodeFont('Sans Bold', 'font_sans_bold')}`,
    );
  });
});
