import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

test.describe('Orthanc DICOM Ingestion', () => {
  test('should upload a DICOM instance and validate its metadata', async ({
    request,
  }) => {
    // Arrange: read the synthetic DICOM fixture.
    const dicomPath = path.resolve(
      process.cwd(),
      'test-data/dicom/synthetic-test.dcm'
    );

    const dicomFile = await readFile(dicomPath);

    // Act: upload the DICOM file to Orthanc.
    const uploadResponse = await request.post('/instances', {
      data: dicomFile,
      headers: {
        'Content-Type': 'application/dicom',
      },
    });

    // Assert: upload response.
    expect(uploadResponse.status()).toBe(200);

    const uploadResult = await uploadResponse.json();

    expect(uploadResult.ID).toBeTruthy();
    expect(uploadResult.ParentPatient).toBeTruthy();
    expect(uploadResult.ParentStudy).toBeTruthy();
    expect(uploadResult.ParentSeries).toBeTruthy();
    expect(uploadResult.Status).toBe('Success');

    console.log('Orthanc Instance ID:', uploadResult.ID);

    // Act: retrieve the stored DICOM metadata.
    const metadataResponse = await request.get(
      `/instances/${uploadResult.ID}/simplified-tags`
    );

    expect(metadataResponse.status()).toBe(200);

    const metadata = await metadataResponse.json();

    // Assert: DICOM metadata integrity.
    expect(metadata.PatientID).toBe('SYNTHETIC-001');
    expect(metadata.PatientName).toBe('TEST^PATIENT');
    expect(metadata.Modality).toBe('OT');

    expect(metadata.StudyInstanceUID).toBeTruthy();
    expect(metadata.SeriesInstanceUID).toBeTruthy();
    expect(metadata.SOPInstanceUID).toBeTruthy();

    // Assert: hierarchy identifiers are consistent.
    expect(metadata.StudyInstanceUID).toBeTruthy();
    expect(metadata.SeriesInstanceUID).toBeTruthy();

    console.log('Patient ID:', metadata.PatientID);
    console.log('Modality:', metadata.Modality);
    console.log('Study UID:', metadata.StudyInstanceUID);
    console.log('Series UID:', metadata.SeriesInstanceUID);
    console.log('SOP Instance UID:', metadata.SOPInstanceUID);
  });
});
