import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { parseDicomFile } from '../../src/utils/dicom-parser';

interface DicomJsonAttribute {
  vr: string;
  Value?: unknown[];
}

interface DicomStoreResponse {
  [tag: string]: DicomJsonAttribute | undefined;
}

interface DicomReferencedInstance {
  [tag: string]: DicomJsonAttribute | undefined;
}

test.describe('DICOMweb STOW-RS Instance Storage', () => {
  test('should store a DICOM instance and validate the response', async ({ request }) => {
    const dicomPath = path.resolve(
      process.cwd(),
      'test-data/dicom/synthetic-test.dcm'
    );

    const dicomBuffer = await readFile(dicomPath);
    const parsedDicom = parseDicomFile(dicomBuffer);

    expect(parsedDicom.studyInstanceUID).toBeTruthy();
    expect(parsedDicom.patientId).toBeTruthy();
    expect(parsedDicom.sopInstanceUID).toBeTruthy();

    const boundary = 'stow-boundary';

    const multipartBody = Buffer.concat([
      Buffer.from(
        `--${boundary}\r\n` +
        'Content-Type: application/dicom\r\n' +
        '\r\n'
      ),
      dicomBuffer,
      Buffer.from(`\r\n--${boundary}--\r\n`),
    ]);

    const response = await request.post('/dicom-web/studies', {
      headers: {
        Accept: 'application/dicom+json',
        'Content-Type':
          `multipart/related; type="application/dicom"; boundary=${boundary}`,
      },
      data: multipartBody,
    });

    expect(response.status()).toBe(200);

    expect(response.headers()['content-type']).toContain(
      'application/dicom+json'
    );

    const result: DicomStoreResponse = await response.json();

    const referencedInstances = result['00081199']?.Value;

    expect(referencedInstances).toBeDefined();
    expect(referencedInstances).toHaveLength(1);

    const storedInstance = referencedInstances?.[0] as DicomReferencedInstance;

    expect(storedInstance['00081155']?.Value?.[0]).toBe(
      parsedDicom.sopInstanceUID
    );

    console.log('STOW-RS instance storage successful:');
    console.log(`Study UID: ${parsedDicom.studyInstanceUID}`);
    console.log(`SOP Instance UID: ${parsedDicom.sopInstanceUID}`);


    // Verify that the stored study is discoverable through QIDO-RS.
    const qidoResponse = await request.get('/dicom-web/studies', {
      params: {
        StudyInstanceUID: parsedDicom.studyInstanceUID!,
      },
    });

    expect(qidoResponse.status()).toBe(200);

    const studies: DicomStoreResponse[] = await qidoResponse.json();

    expect(studies).toHaveLength(1);

    expect(studies[0]['0020000D']?.Value?.[0]).toBe(
      parsedDicom.studyInstanceUID
    );

    expect(studies[0]['00100020']?.Value?.[0]).toBe(
      parsedDicom.patientId
    );

    console.log('QIDO-RS post-storage verification successful.');

  });
});