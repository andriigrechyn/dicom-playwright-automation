import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

import { OrthancClient } from '../../src/clients/orthanc.client';
import { parseDicomFile } from '../../src/utils/dicom-parser';

test.describe('DICOM Metadata Cross-Validation', () => {
  test('should match parsed DICOM metadata with Orthanc metadata', async ({
    request,
  }) => {
    const orthanc = new OrthancClient(request);

    const dicomPath = path.resolve(
      process.cwd(),
      'test-data/dicom/synthetic-test.dcm'
    );

    // Read and independently parse the original DICOM file.
    const originalFile = await readFile(dicomPath);
    const parsedDicom = parseDicomFile(originalFile);

    // Upload the original file to Orthanc.
    const uploadResult = await orthanc.uploadInstance(originalFile);

    expect(['Success', 'AlreadyStored']).toContain(uploadResult.Status);

    // Retrieve metadata stored and reported by Orthanc.
    const orthancMetadata = await orthanc.getInstanceMetadata(
      uploadResult.ID
    );

    // Cross-validate metadata from both sources.
    expect(orthancMetadata.PatientID).toBe(parsedDicom.patientId);
    expect(orthancMetadata.PatientName).toBe(parsedDicom.patientName);
    expect(orthancMetadata.StudyInstanceUID).toBe(
      parsedDicom.studyInstanceUID
    );
    expect(orthancMetadata.SeriesInstanceUID).toBe(
      parsedDicom.seriesInstanceUID
    );
    expect(orthancMetadata.SOPInstanceUID).toBe(parsedDicom.sopInstanceUID);
    expect(orthancMetadata.Modality).toBe(parsedDicom.modality);

    console.log('DICOM metadata cross-validation successful:');
    console.log(`Patient ID: ${parsedDicom.patientId}`);
    console.log(`Patient Name: ${parsedDicom.patientName}`);
    console.log(`Study UID: ${parsedDicom.studyInstanceUID}`);
    console.log(`Series UID: ${parsedDicom.seriesInstanceUID}`);
    console.log(`SOP Instance UID: ${parsedDicom.sopInstanceUID}`);
    console.log(`Modality: ${parsedDicom.modality}`);
  });
});
