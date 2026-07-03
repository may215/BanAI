import { test, expect } from '@playwright/test';

test.describe('BanAI Application E2E', () => {
  test('should load the application', async ({ page }) => {
    await page.goto('/');
    
    // Check main elements are visible
    await expect(page.getByText('BanAI')).toBeVisible();
    await expect(page.getByText('Inspector')).toBeVisible();
    await expect(page.getByText('AI Image Studio')).toBeVisible();
    await expect(page.getByText('Generate Design')).toBeVisible();
  });

  test('should navigate between sidebar tabs', async ({ page }) => {
    await page.goto('/');

    // Click Templates
    await page.getByText('Templates').click();
    await expect(page.getByText('Style Templates')).toBeVisible();

    // Click Layouts
    await page.getByText('Layouts').click();
    await expect(page.getByText('Layout Presets')).toBeVisible();

    // Click Elements
    await page.getByText('Elements').click();
    await expect(page.getByText('Layers')).toBeVisible();

    // Click AI Images to go back
    await page.getByText('AI Images').click();
    await expect(page.getByText('AI Image Studio')).toBeVisible();
  });

  test('should open and close settings modal', async ({ page }) => {
    await page.goto('/');

    // Open settings via sidebar
    await page.getByText('Settings').click();
    await expect(page.getByText('AI Settings')).toBeVisible();
    await expect(page.getByText('Cancel')).toBeVisible();
    await expect(page.getByText('Save Settings')).toBeVisible();

    // Close via Cancel
    await page.getByText('Cancel').click();
    await expect(page.getByText('AI Settings')).not.toBeVisible();
  });

  test('should change AI provider in settings', async ({ page }) => {
    await page.goto('/');

    // Open settings
    await page.getByText('Settings').click();
    await expect(page.getByText('AI Settings')).toBeVisible();

    // Click OpenAI
    await page.getByText('openai').click();
    // Endpoint URL field should appear for OpenAI
    await expect(page.getByPlaceholder(/https:\/\/api\.openai\.com/)).toBeVisible();

    // Click Local
    await page.getByText('local').click();
    await expect(page.getByPlaceholder(/http:\/\/localhost/)).toBeVisible();

    // Click Google back
    await page.getByText('google').click();
  });

  test('should show canvas controls', async ({ page }) => {
    await page.goto('/');
    
    // Check zoom controls
    await expect(page.getByText('100%')).toBeVisible();
    
    // Check magic prompt
    await expect(page.getByPlaceholder(/Magic Prompt/)).toBeVisible();
    await expect(page.getByText('Apply')).toBeVisible();
    
    // Check pan tool button
    await expect(page.getByTitle('Pan tool (Space or Middle Click)')).toBeVisible();
  });

  test('should show export button and new design button', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText('Export')).toBeVisible();
    await expect(page.getByText('New BanAI Design')).toBeVisible();
  });

  test('should show toggle overlays in inspector', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByText('Layout Grid')).toBeVisible();
    await expect(page.getByText('AI Texture')).toBeVisible();
    await expect(page.getByText('AI Credits')).toBeVisible();
  });

  test('should show footer bar', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText(/2026 BanAI/)).toBeVisible();
    await expect(page.getByText('Terms')).toBeVisible();
    await expect(page.getByText('Privacy')).toBeVisible();
    await expect(page.getByText('Feedback')).toBeVisible();
  });

  test('should handle empty canvas state', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText('Drag elements here')).toBeVisible();
  });

  test('should adjust zoom via zoom controls', async ({ page }) => {
    await page.goto('/');
    
    // Find zoom percentage element
    const zoomDisplay = page.getByText('100%');
    await expect(zoomDisplay).toBeVisible();

    // Zoom in button
    const zoomInButton = page.locator('button').filter({ has: page.locator('svg.lucide-zoom-in') });
    const zoomOutButton = page.locator('button').filter({ has: page.locator('svg.lucide-zoom-out') });

    if (await zoomInButton.count() > 0) {
      await zoomInButton.first().click();
    }
    
    if (await zoomOutButton.count() > 0) {
      await zoomOutButton.first().click();
    }
  });

  test('should interact with the magic prompt', async ({ page }) => {
    await page.goto('/');

    const magicInput = page.getByPlaceholder(/Magic Prompt/);
    await magicInput.fill('Make it blue');
    await expect(magicInput).toHaveValue('Make it blue');

    // Apply button should be enabled
    await expect(page.getByText('Apply')).toBeEnabled();
  });
});
