// Detects automated / crawler traffic so it is not counted as a real visitor.
const BOT_UA_PATTERNS = [
  'bot', 'crawler', 'crawl', 'spider', 'slurp', 'scrapy', 'scraper',
  'headless', 'phantomjs', 'puppeteer', 'playwright', 'selenium',
  'python-requests', 'curl/', 'wget', 'httpclient', 'axios/', 'go-http-client',
  'java/', 'okhttp', 'libwww', 'lighthouse', 'pingdom', 'uptimerobot',
  'gptbot', 'claudebot', 'perplexity', 'bytespider', 'ahrefs', 'semrush',
  'mj12', 'dotbot', 'petalbot', 'dataforseo', 'barkrowler', 'seekport',
  'facebookexternalhit', 'embedly', 'preview', 'monitor',
];

export function isBotVisitor(): boolean {
  if (typeof navigator === 'undefined') return true;

  const ua = (navigator.userAgent || '').toLowerCase();
  if (!ua) return true;
  if (BOT_UA_PATTERNS.some((p) => ua.includes(p))) return true;

  // Automation flags
  if ((navigator as unknown as { webdriver?: boolean }).webdriver) return true;
  if ('__nightmare' in window || '_phantom' in window || 'callPhantom' in window) return true;

  // Headless browsers usually expose no languages and no plugins
  if (!navigator.languages || navigator.languages.length === 0) return true;

  // Zero-size / offscreen rendering typical of automated sweeps
  if (window.outerWidth === 0 || window.outerHeight === 0) return true;
  if (window.screen && (window.screen.width === 0 || window.screen.height === 0)) return true;

  return false;
}
