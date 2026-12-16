import { test, expect } from '@playwright/test';

test.describe('Orthanc Negative API Testing', () => {
    test('should reject an invalid DICOM upload', async ({ request }) => {
        // Arrange: create a payload that is not a valid DICOM file
        const invalidPayload = Buffer.from(
            'This is not a valid DICOM file'
        );

        // Act: attempt to upload it as a DICOM object
        const response = await request.post('/instances', {
            data: invalidPayload,
            headers: {
                'Content-Type': 'application/dicom',
            }
        });

        // Assert: Orthanc should reject the invalid payload
        expect(response.status()).toBe(400);

        const errorResponse = await response.json();

        expect(errorResponse.HttpStatus).toBe(400);
        expect(errorResponse.Message).toBe('Bad file format');
        expect(errorResponse.OrthancStatus).toBe(15);

        console.log('Invalid upload HTTP status:', response.status());
        console.log('Orthanc error response:', await response.text());
    });

    test('should return 404 when requesting a nonexistent instance', async ({ request }) => {
        const nonexistentInstanceId = 'nonexistent-instance-id';

        const response = await request.get(
            `/instances/${nonexistentInstanceId}`
        );

        expect(response.status()).toBe(404);

        console.log('Nonexistent instance HTTP status:', response.status());
    });


    test('should return 404 when retrieving a nonexistent DICOM file', async ({ request }) => {
        const nonexistentInstanceId = 'nonexistent-instance-id';

        const response = await request.get(
            `/instances/${nonexistentInstanceId}/file`, {
            headers: {
                Accept: 'application/dicom',
            }
        });

        expect(response.status()).toBe(404);

        console.log(
            'Nonexistent DICOM file retrieval HTTP status:',
            response.status()
        );
    });

});
