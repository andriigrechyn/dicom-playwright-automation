import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

interface DicomJsonAttribute {
  vr: string;
  Value?: unknown[];
}

interface DicomStudy {
  [tag: string]: DicomJsonAttribute | undefined;
}

test.describe('DICOMweb QIDO-RS Study Search', () => {
  test.beforeEach(async ({ request }) => {
    const dicomPath = path.resolve(
      process.cwd(),
      'test-data/dicom/synthetic-test.dcm'
    );

    const dicomBuffer = await readFile(dicomPath);

    const uploadResponse = await request.post('/instances', {
      data: dicomBuffer,
      headers: {
        'Content-Type': 'application/dicom',
      },
    });

    expect(uploadResponse.status()).toBe(200);

    const uploadResult = await uploadResponse.json();
    expect(['Success', 'AlreadyStored']).toContain(uploadResult.Status);
  });

  test('should retrieve studies and validate DICOM JSON metadata', async ({ request }) => {
    const response = await request.get('/dicom-web/studies');

    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain(
      'application/dicom+json'
    );

    const studies: DicomStudy[] = await response.json();

    const study = studies.find(
      (item) => item['00100020']?.Value?.[0] === 'SYNTHETIC-001'
    );

    expect(study).toBeDefined();
    expect(study?.['00100020']?.vr).toBe('LO');
    expect(study?.['00100010']?.Value?.[0]).toEqual({
      Alphabetic: 'TEST^PATIENT',
    });
    expect(study?.['00080061']?.Value).toContain('OT');
    expect(study?.['0020000D']?.Value?.[0]).toBeTruthy();

    console.log('QIDO-RS study search successful:');
    console.log(`Patient ID: ${study?.['00100020']?.Value?.[0]}`);
    console.log(`Study UID: ${study?.['0020000D']?.Value?.[0]}`);
  });

  test('should filter studies by Patient ID', async ({ request }) => {
    const response = await request.get('/dicom-web/studies', {
      params: {
        PatientID: 'SYNTHETIC-001',
      },
    });

    expect(response.status()).toBe(200);

    const studies: DicomStudy[] = await response.json();

    expect(studies.length).toBeGreaterThan(0);

    for (const study of studies) {
      expect(study['00100020']?.Value?.[0]).toBe('SYNTHETIC-001');
    }

    console.log(`Filtered studies returned: ${studies.length}`);
  });

  test('should return an empty result for an unknown Patient ID', async ({ request }) => {
    const response = await request.get('/dicom-web/studies', {
      params: {
        PatientID: 'NONEXISTENT-999',
      },
    });

    expect(response.status()).toBe(200);

    const studies: DicomStudy[] = await response.json();

    expect(studies).toEqual([]);
  });
});
