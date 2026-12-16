import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

import {
  parseDicomFile,
  extractDicomFromMultipart,
} from '../../src/utils/dicom-parser';

test.describe('DICOMweb WADO-RS Instance Retrieval', () => {
  test('should retrieve a DICOM instance and validate its content', async ({ request }) => {
    const originalFile = await readFile(
      path.resolve(
        process.cwd(),
        'test-data/dicom/synthetic-test.dcm'
      )
    );

    const originalDicom = parseDicomFile(originalFile);

    const url =
      `/dicom-web/studies/${originalDicom.studyInstanceUID}` +
      `/series/${originalDicom.seriesInstanceUID}` +
      `/instances/${originalDicom.sopInstanceUID}`;

    const response = await request.get(url, {
      headers: {
        Accept: 'multipart/related; type="application/dicom"',
      },
    });

    expect(response.status()).toBe(200);

    const contentType = response.headers()['content-type'];

    expect(contentType).toContain('multipart/related');
    expect(contentType).toContain('application/dicom');

    const multipartBuffer = Buffer.from(await response.body());

    const retrievedFile = extractDicomFromMultipart(multipartBuffer);
    const retrievedDicom = parseDicomFile(retrievedFile);

    // Validate DICOM metadata.
    expect(retrievedDicom.patientId).toBe(originalDicom.patientId);
    expect(retrievedDicom.patientName).toBe(originalDicom.patientName);

    expect(retrievedDicom.studyInstanceUID).toBe(
      originalDicom.studyInstanceUID
    );

    expect(retrievedDicom.seriesInstanceUID).toBe(
      originalDicom.seriesInstanceUID
    );

    expect(retrievedDicom.sopInstanceUID).toBe(
      originalDicom.sopInstanceUID
    );

    expect(retrievedDicom.modality).toBe(originalDicom.modality);

    // Validate the complete DICOM payload.
    expect(retrievedFile.equals(originalFile)).toBe(true);

    console.log('WADO-RS retrieval successful:');
    console.log(`Patient ID: ${retrievedDicom.patientId}`);
    console.log(`Study UID: ${retrievedDicom.studyInstanceUID}`);
    console.log(`SOP Instance UID: ${retrievedDicom.sopInstanceUID}`);
    console.log(`Retrieved DICOM size: ${retrievedFile.length} bytes`);
    console.log('Binary content matches original fixture: true');
  });

  test('should return an error for a nonexistent DICOM instance', async ({ request }) => {
    const response = await request.get(
      '/dicom-web/studies/1.2.3/series/1.2.3/instances/1.2.3',
      {
        headers: {
            Accept: 'multipart/related; type="application/dicom"',
        },
      }
    );

    console.log('HTTP status:', response.status());
    console.log('Response body:', await response.text());

    expect(response.status()).toBe(404);
  });
});
