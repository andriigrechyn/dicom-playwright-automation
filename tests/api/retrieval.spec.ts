import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { OrthancClient } from '../../src/clients/orthanc.client';

test.describe('Orthanc DICOM Retrieval', () => {
  test('should retrieve the original DICOM file without content changes', async ({
    request,
  }) => {
    // Arrange
    const orthanc = new OrthancClient(request);

    const dicomPath = path.resolve(
      process.cwd(),
      'test-data/dicom/synthetic-test.dcm'
    );

    const originalFile = await readFile(dicomPath);

    // Act: upload the original DICOM file
    const uploadResult = await orthanc.uploadInstance(originalFile);

    expect(['Success', 'AlreadyStored']).toContain(uploadResult.Status);
    expect(uploadResult.ID).toBeTruthy();

    // Act: retrieve the stored DICOM file
    const retrievedFile = await orthanc.getInstanceFile(
      uploadResult.ID
    );

    // Assert: validate file integrity
    expect(retrievedFile.length).toBeGreaterThan(0);
    expect(retrievedFile.length).toBe(originalFile.length);
    expect(retrievedFile.equals(originalFile)).toBe(true);

    console.log('Original file size:', originalFile.length);
    console.log('Retrieved file size:', retrievedFile.length);
    console.log('Binary content matches:', retrievedFile.equals(originalFile));
  });
});
