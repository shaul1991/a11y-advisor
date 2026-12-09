// Keep the CLI, Playwright and Chromium real. Supply only the network response.
const { readFileSync } = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const body = readFileSync(path.join(__dirname, 'mobile-menu.html'), 'utf8');
const launch = chromium.launch.bind(chromium);
chromium.launch = async (options) => {
  const browser = await launch(options);
  const newContext = browser.newContext.bind(browser);
  browser.newContext = async (contextOptions) => {
    const context = await newContext(contextOptions);
    await context.route('**/*', (route) => route.fulfill({
      contentType: 'text/html',
      body
    }));
    return context;
  };
  return browser;
};
