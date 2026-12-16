import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { OrthancClient } from '../../src/clients/orthanc.client';

test.describe('Orthanc DICOM Ingestion', () => {
  let orthanc: OrthancClient;
  let dicomFile: Buffer;

  test.beforeEach(async ({ request }) => {
    orthanc = new OrthancClient(request);

    const dicomPath = path.resolve(
      process.cwd(),
      'test-data/dicom/synthetic-test.dcm'
    );

    dicomFile = await readFile(dicomPath);
  });

  test('should upload a DICOM instance and validate its metadata', async () => {
    const uploadResult = await orthanc.uploadInstance(dicomFile);

    expect(['Success', 'AlreadyStored']).toContain(uploadResult.Status);
    expect(uploadResult.ID).toBeTruthy();
    expect(uploadResult.ParentPatient).toBeTruthy();
    expect(uploadResult.ParentStudy).toBeTruthy();
    expect(uploadResult.ParentSeries).toBeTruthy();

    const metadata = await orthanc.getInstanceMetadata(uploadResult.ID);

    expect(metadata.PatientID).toBe('SYNTHETIC-001');
    expect(metadata.PatientName).toBe('TEST^PATIENT');
    expect(metadata.Modality).toBe('OT');
    expect(metadata.StudyInstanceUID).toBeTruthy();
    expect(metadata.SeriesInstanceUID).toBeTruthy();
    expect(metadata.SOPInstanceUID).toBeTruthy();

    console.log('Uploaded instance:', uploadResult.ID);
    console.log('Patient ID:', metadata.PatientID);
    console.log('Modality:', metadata.Modality);
  });

  test('should recognize a duplicate DICOM instance', async () => {
    const firstUpload = await orthanc.uploadInstance(dicomFile);
    const secondUpload = await orthanc.uploadInstance(dicomFile);

    expect(secondUpload.Status).toBe('AlreadyStored');
    expect(secondUpload.ID).toBe(firstUpload.ID);
  });
});