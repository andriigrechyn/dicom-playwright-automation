import { test, expect } from '@playwright/test';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

import { OrthancClient } from '../../src/clients/orthanc.client';
import { parseDicomFile } from '../../src/utils/dicom-parser';

const execFileAsync = promisify(execFile);

test.describe('DICOM DIMSE C-STORE', () => {
  test('should transmit a DICOM instance and verify stored metadata', async ({
    request,
  }) => {
    const host = process.env.DICOM_HOST ?? 'localhost';
    const port = process.env.DICOM_PORT ?? '4242';

    const dicomPath = path.resolve(
      process.cwd(),
      'test-data/dicom/synthetic-test.dcm'
    );

    const originalFile = await readFile(dicomPath);
    const parsedDicom = parseDicomFile(originalFile);

    // Transmit the DICOM instance using DCMTK.
    const { stdout, stderr } = await execFileAsync('storescu', [
      '-v',
      '-aet',
      'TEST_SCU',
      '-aec',
      'ORTHANC',
      host,
      port,
      dicomPath,
    ]);

    const output = `${stdout}\n${stderr}`;

    console.log('DICOM C-STORE output:');
    console.log(output);

    expect(output).toContain('Association Accepted');
    expect(output).toContain('Received Store Response (Success)');

    // Verify the instance through Orthanc REST API.
    const orthanc = new OrthancClient(request);

    const instances = await request.get('/instances');
    expect(instances.status()).toBe(200);

    const instanceIds: string[] = await instances.json();

    // Find the instance by its SOP Instance UID.
    let matchingInstanceId: string | undefined;

    for (const instanceId of instanceIds) {
      const metadata = await orthanc.getInstanceMetadata(instanceId);

      if (metadata.SOPInstanceUID === parsedDicom.sopInstanceUID) {
        matchingInstanceId = instanceId;
        break;
      }
    }

    expect(matchingInstanceId).toBeDefined();

    const storedMetadata = await orthanc.getInstanceMetadata(
      matchingInstanceId!
    );

    expect(storedMetadata.PatientID).toBe(parsedDicom.patientId);
    expect(storedMetadata.PatientName).toBe(parsedDicom.patientName);
    expect(storedMetadata.StudyInstanceUID).toBe(
      parsedDicom.studyInstanceUID
    );
    expect(storedMetadata.SeriesInstanceUID).toBe(
      parsedDicom.seriesInstanceUID
    );
    expect(storedMetadata.SOPInstanceUID).toBe(parsedDicom.sopInstanceUID);
    expect(storedMetadata.Modality).toBe(parsedDicom.modality);

    console.log('C-STORE storage validation successful:');
    console.log(`Orthanc Instance ID: ${matchingInstanceId}`);
    console.log(`Patient ID: ${storedMetadata.PatientID}`);
    console.log(`SOP Instance UID: ${storedMetadata.SOPInstanceUID}`);
  });
});
