import { test, expect } from '@playwright/test';

test.describe('Orthanc API Health', () => {

  test('should return successful response from Orthanc server', async ({ request }) => {

    const response = await request.get('/system');

    expect(response.status()).toBe(200);
    expect(response.ok()).toBeTruthy();

    const systemInfo = await response.json();

    expect(systemInfo.Version).toBeTruthy();

    console.log(`Orthanc version: ${systemInfo.Version}`);
  });

});
