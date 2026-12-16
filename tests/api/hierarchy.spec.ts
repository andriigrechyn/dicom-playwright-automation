import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

test.describe('DICOM Hierarchy Validation', () => {
    test('should maintain Patient → Study → Series → Instance relationships', async ({
        request,
    }) => {
        // Arrange: load the synthetic DICOM file
        const dicomPath = path.resolve(
            process.cwd(),
            'test-data/dicom/synthetic-test.dcm'
        );
        const dicomFile = await readFile(dicomPath);

        // Act: upload the DICOM instance
        const uploadResponse = await request.post('/instances', {
            data: dicomFile,
            headers: {
                'Content-Type': 'application/dicom',
            },
        });

        expect(uploadResponse.status()).toBe(200);

        const uploadResult = await uploadResponse.json();

        const patientId = uploadResult.ParentPatient;
        const studyId = uploadResult.ParentStudy;
        const seriesId = uploadResult.ParentSeries;
        const instanceId = uploadResult.ID;

        expect(patientId).toBeTruthy();
        expect(studyId).toBeTruthy();
        expect(seriesId).toBeTruthy();
        expect(instanceId).toBeTruthy();

        // Act: retrieve all four hierarchy resources
        const [patientResponse, studyResponse, seriesResponse, instanceResponse] =
            await Promise.all([
                request.get(`/patients/${patientId}`),
                request.get(`/studies/${studyId}`),
                request.get(`/series/${seriesId}`),
                request.get(`/instances/${instanceId}`),
            ]);

        // Assert: all resources exist
        expect(patientResponse.status()).toBe(200);
        expect(studyResponse.status()).toBe(200);
        expect(seriesResponse.status()).toBe(200);
        expect(instanceResponse.status()).toBe(200);

        const [patient, study, series, instance] = await Promise.all([
            patientResponse.json(),
            studyResponse.json(),
            seriesResponse.json(),
            instanceResponse.json(),
        ]);

        // Assert: parent-child relationships are correct
        expect(patient.Type).toBe('Patient');
        expect(patient.Studies).toContain(studyId);

        expect(study.Type).toBe('Study');
        expect(study.ParentPatient).toBe(patientId);
        expect(study.Series).toContain(seriesId);

        expect(series.Type).toBe('Series');
        expect(series.ParentStudy).toBe(studyId);
        expect(series.Instances).toContain(instanceId);

        expect(instance.Type).toBe('Instance');
        expect(instance.ParentSeries).toBe(seriesId);

        console.log('DICOM hierarchy validated:');
        console.log(`Patient:  ${patientId}`);
        console.log(`Study:    ${studyId}`);
        console.log(`Series:   ${seriesId}`);
        console.log(`Instance: ${instanceId}`);
    });
});
