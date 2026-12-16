import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { parseDicomFile } from '../../src/utils/dicom-parser';

test.describe('DICOM File Parsing', () => {
  test('should independently parse DICOM metadata and pixel data', async () => {
    const dicomPath = path.resolve(
      process.cwd(),
      'test-data/dicom/synthetic-test.dcm'
    );

    const dicomFile = await readFile(dicomPath);

    const dicom = parseDicomFile(dicomFile);

    expect(dicom.patientId).toBe('SYNTHETIC-001');
    expect(dicom.patientName).toBe('TEST^PATIENT');

    expect(dicom.studyInstanceUID).toBeTruthy();
    expect(dicom.seriesInstanceUID).toBeTruthy();
    expect(dicom.sopInstanceUID).toBeTruthy();

    expect(dicom.modality).toBe('OT');

    expect(dicom.rows).toBe(2);
    expect(dicom.columns).toBe(2);

    expect(dicom.pixelData).toBeTruthy();
    expect(dicom.pixelData?.length).toBeGreaterThan(0);

    console.log('DICOM parsed successfully:');
    console.log('Patient ID:', dicom.patientId);
    console.log('Patient Name:', dicom.patientName);
    console.log('Modality:', dicom.modality);
    console.log('Image dimensions:', `${dicom.rows} x ${dicom.columns}`);
    console.log('Pixel data length:', dicom.pixelData?.length);
  });
});
