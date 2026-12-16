import { test, expect } from '@playwright/test';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

test.describe('DICOM DIMSE Connectivity', () => {
  test('should successfully establish association and perform C-ECHO', async () => {
    const host = process.env.DICOM_HOST ?? 'localhost';
    const port = process.env.DICOM_PORT ?? '4242';

    const { stdout, stderr } = await execFileAsync('echoscu', [
      '-v',
      '-aet',
      'TEST_SCU',
      '-aec',
      'ORTHANC',
      host,
      port,
    ]);

    const output = `${stdout}\n${stderr}`;

    console.log('DICOM C-ECHO output:');
    console.log(output);

    expect(output).toContain('Association Accepted');
    expect(output).toContain('Received Echo Response (Success)');
  });
});
