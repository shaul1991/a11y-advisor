// Keep the CLI, Playwright and Chromium real. Supply only the network response.
const { chromium } = require('playwright');
const launch = chromium.launch.bind(chromium);
chromium.launch = async (options) => {
  const browser = await launch(options);
  const newContext = browser.newContext.bind(browser);
  browser.newContext = async (contextOptions) => {
    const context = await newContext(contextOptions);
    await context.route('**/*', (route) => route.fulfill({
      contentType: 'text/html',
      body: '<html lang="en"><title>Fixture</title><main><h1>Test</h1><button></button></main></html>'
    }));
    return context;
  };
  return browser;
};
