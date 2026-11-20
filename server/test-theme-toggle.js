import { chromium } from 'playwright-core';
import assert from 'node:assert';

const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const BASE_URL = 'http://localhost:3001';

async function testThemeToggle() {
  console.log('🚀 Testing Dark/Light Theme Feature...\n');

  const browser = await chromium.launch({
    executablePath: EDGE_PATH,
    headless: true
  });

  const context = await browser.newContext();
  const page = await context.newPage();
  page.setDefaultTimeout(30000);
  page.setDefaultNavigationTimeout(30000);

  try {
    console.log('--- 1. Navigating to Landing Page ---');
    await page.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('button[aria-label="Toggle theme"]');

    // Check initial theme
    const initialIsDark = await page.evaluate(() => document.documentElement.classList.contains('dark'));
    console.log(`Initial theme has 'dark' class: ${initialIsDark}`);

    // Click theme toggle button
    console.log('--- 2. Clicking Theme Toggle Button ---');
    await page.click('button[aria-label="Toggle theme"]');
    await page.waitForTimeout(500);

    const toggledIsDark = await page.evaluate(() => document.documentElement.classList.contains('dark'));
    console.log(`After 1st click, 'dark' class present: ${toggledIsDark}`);
    assert.notStrictEqual(toggledIsDark, initialIsDark, 'Theme class should have toggled');

    const storedTheme = await page.evaluate(() => localStorage.getItem('theme'));
    console.log(`Stored theme in localStorage: ${storedTheme}`);
    assert.strictEqual(storedTheme, toggledIsDark ? 'dark' : 'light');
    console.log('✅ PASS: First toggle successfully changed document theme and localStorage!');

    // Click again to toggle back
    console.log('--- 3. Clicking Theme Toggle Again (Revert) ---');
    await page.click('button[aria-label="Toggle theme"]');
    await page.waitForTimeout(500);

    const revertedIsDark = await page.evaluate(() => document.documentElement.classList.contains('dark'));
    console.log(`After 2nd click, 'dark' class present: ${revertedIsDark}`);
    assert.strictEqual(revertedIsDark, initialIsDark, 'Theme class should have reverted back');

    const revertedStoredTheme = await page.evaluate(() => localStorage.getItem('theme'));
    assert.strictEqual(revertedStoredTheme, initialIsDark ? 'dark' : 'light');
    console.log('✅ PASS: Second toggle successfully reverted back!');

    console.log('\n==========================================');
    console.log('✅ THEME TOGGLE VERIFIED WORKING 100%!');
    console.log('==========================================');
  } finally {
    await browser.close();
  }
}

testThemeToggle().catch((err) => {
  console.error('❌ Theme toggle test failed:', err);
  process.exit(1);
});
