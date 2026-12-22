import { test, expect } from '@playwright/test';

test('market selects the matching currency and invalid fields are highlighted', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Market').selectOption('Thailand');

  const amount = page.getByLabel('Estimated amount (THB)');
  await expect(amount).toBeVisible();
  await page.getByRole('button', { name: /Submit claim/ }).click();

  await expect(page.getByRole('status')).toContainText('Please fix the highlighted fields');
  await expect(amount).toHaveAttribute('aria-invalid', 'true');
  await expect(amount).toHaveCSS('border-color', 'rgb(181, 69, 61)');
  await expect(page.getByText('Enter your name.')).toBeVisible();
});

test('claimant and officer can complete the information request flow', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Report an incident' })).toBeVisible();

  await page.getByLabel('Your name').fill('Playwright Claimant');
  await page.getByLabel('Email address').fill('playwright@example.com');
  await page.getByLabel('Market').selectOption('Singapore');
  await page.getByLabel('Incident date').fill('2026-12-18');
  await page.getByLabel('What happened?').fill('Playwright flow test, minor car park damage.');
  await page.getByLabel('Estimated amount (SGD)').fill('875');
  await page.getByRole('button', { name: /Submit claim/ }).click();

  const notice = page.getByRole('status');
  await expect(notice).toContainText('Claim submitted. Save this reference:');
  const noticeText = await notice.innerText();
  const reference = noticeText.match(/CLM-[A-F0-9]{8}/)?.[0];
  expect(reference).toBeTruthy();

  await page.getByRole('button', { name: 'Claims workspace' }).click();
  const row = page.locator('.queue-row').filter({ hasText: reference! });
  await expect(row).toBeVisible();
  await row.getByRole('button', { name: 'Take claim' }).click();
  await expect(row.getByText('In review')).toBeVisible();

  await row.getByRole('button', { name: 'Request info' }).click();
  await page.getByLabel('What information should the claimant provide?').fill('Please provide the repair estimate.');
  await page.getByRole('button', { name: 'Send request' }).click();
  await expect(row.getByText('Info requested')).toBeVisible();

  await page.getByRole('button', { name: 'Claimant portal' }).click();
  await page.getByRole('textbox', { name: 'Claim reference' }).fill(reference!);
  await page.getByRole('button', { name: 'Look up' }).click();
  await expect(page.getByText('More information requested')).toBeVisible();
  await page.getByPlaceholder('Add your response').fill('Repair estimate is SGD 875.');
  await page.getByRole('button', { name: 'Send information' }).click();

  await page.getByRole('button', { name: 'Claims workspace' }).click();
  const reviewedRow = page.locator('.queue-row').filter({ hasText: reference! });
  await expect(reviewedRow.getByText('In review')).toBeVisible();
  await reviewedRow.getByRole('button', { name: 'Approve' }).click();
  await page.getByLabel('Reason for approval').fill('Estimate reviewed and accepted.');
  await page.getByRole('button', { name: 'Confirm approval' }).click();
  await expect(reviewedRow.getByText('Approved')).toBeVisible();
  await expect(reviewedRow.getByText('Alex Morgan')).toBeVisible();

  await page.getByRole('button', { name: 'Claimant portal' }).click();
  await page.getByRole('textbox', { name: 'Claim reference' }).fill(reference!);
  await page.getByRole('button', { name: 'Look up' }).click();
  await expect(page.locator('.timeline')).toContainText('Claim approved: Estimate reviewed and accepted.');
  await expect(page.locator('.timeline')).toContainText('Alex Morgan');
});

test('rejection history records the officer, reason and time', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Your name').fill('Rejection History Claimant');
  await page.getByLabel('Email address').fill('reject-history@example.com');
  await page.getByLabel('Incident date').fill('2026-12-18');
  await page.getByLabel('What happened?').fill('Test claim for rejection history.');
  await page.getByLabel('Estimated amount (SGD)').fill('400');
  await page.getByRole('button', { name: /Submit claim/ }).click();
  const reference = (await page.getByRole('status').innerText()).match(/CLM-[A-F0-9]{8}/)?.[0];
  expect(reference).toBeTruthy();

  await page.getByRole('button', { name: 'Claims workspace' }).click();
  const row = page.locator('.queue-row').filter({ hasText: reference! });
  await row.getByRole('button', { name: 'Take claim' }).click();
  await row.getByRole('button', { name: 'Reject' }).click();
  await row.getByRole('button', { name: 'Confirm rejection' }).click();
  const rejectionReason = page.getByLabel('Reason for rejection');
  await expect(page.getByText('Enter a reason before rejecting this claim.')).toBeVisible();
  await expect(rejectionReason).toHaveAttribute('aria-invalid', 'true');
  await expect(rejectionReason).toHaveCSS('border-color', 'rgb(181, 69, 61)');
  await rejectionReason.fill('The incident is outside the policy coverage.');
  await page.getByRole('button', { name: 'Confirm rejection' }).click();
  await expect(row.getByText('Rejected')).toBeVisible();
  await expect(row.getByText('Alex Morgan')).toBeVisible();

  await page.getByRole('button', { name: 'Claimant portal' }).click();
  await page.getByRole('textbox', { name: 'Claim reference' }).fill(reference!);
  await page.getByRole('button', { name: 'Look up' }).click();
  await expect(page.locator('.timeline')).toContainText('Claim rejected: The incident is outside the policy coverage.');
  await expect(page.locator('.timeline')).toContainText('Alex Morgan');
});
