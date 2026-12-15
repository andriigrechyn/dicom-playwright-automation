import { test, expect, type APIRequestContext } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

type UploadResult = {
    Status: string;
    ID: string;
    ParentPatient: string;
    ParentStudy: string;
    ParentSeries: string;
};

type InstanceMetadata = {
    PatientID: string;
    PatientName: string;
    Modality: string;
    StudyInstanceUID: string;
    SeriesInstanceUID: string;
    SOPInstanceUID: string;
};

class OrthancClient {
    constructor(public readonly request: APIRequestContext) { }

    async dispose(): Promise<void> {
        await this.request.dispose();
    }

    async uploadInstance(dicom: Buffer): Promise<UploadResult> {
        const response = await this.request.post('/instances', { data: dicom });
        if (!response.ok()) {
            throw new Error(
                `Orthanc upload failed: ${response.status()} ${await response.text()}`
            );
        }
        return response.json() as Promise<UploadResult>;
    }

    async getInstanceMetadata(instanceId: string): Promise<InstanceMetadata> {
        const response = await this.request.get(
            `/instances/${encodeURIComponent(instanceId)}/simplified-tags`
        );
        if (!response.ok()) {
            throw new Error(
                `Orthanc metadata request failed: ${response.status()} ${await response.text()}`
            );
        }
        return response.json() as Promise<InstanceMetadata>;
    }
}

test.describe('Orthanc DICOM Ingestion', () => {
    let orthanc: OrthancClient;
    let dicomFile: Buffer;

    test.beforeAll(async ({ playwright }) => {
        const request = await playwright.request.newContext({
            baseURL: 'http://localhost:8042',
            extraHTTPHeaders: {
                Accept: 'application/json',
            },
        });

        orthanc = new OrthancClient(request);

        const dicomPath = path.resolve(
            process.cwd(),
            'test-data/dicom/synthetic-test.dcm'
        );

        dicomFile = await readFile(dicomPath);
    });

    test.afterAll(async () => {
        await orthanc.dispose();
    });

    test('should upload a DICOM instance and validate metadata', async () => {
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
