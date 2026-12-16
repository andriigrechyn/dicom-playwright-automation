import { APIRequestContext, expect } from '@playwright/test';

export interface OrthancUploadResult {
    ID: string;
    ParentPatient: string;
    ParentStudy: string;
    ParentSeries: string;
    Status: 'Success' | 'AlreadyStored';
}

export class OrthancClient {
    constructor(private readonly request: APIRequestContext) { }

    async getSystemInfo() {
        const response = await this.request.get('/system');
        expect(response.status()).toBe(200);
        return response.json();
    }

    async uploadInstance(
        dicomBuffer: Buffer
    ): Promise<OrthancUploadResult> {
        const response = await this.request.post('/instances', {
            data: dicomBuffer,
            headers: {
                'Content-Type': 'application/dicom',
            },
        });

        expect(response.status()).toBe(200);
        return response.json();
    }

    async getInstanceMetadata(instanceId: string) {
        const response = await this.request.get(
            `/instances/${instanceId}/simplified-tags`
        );

        expect(response.status()).toBe(200);
        return response.json();
    }

    async getInstance(instanceId: string) {
        const response = await this.request.get(
            `/instances/${instanceId}`
        );

        expect(response.status()).toBe(200);
        return response.json();
    }


    async getInstanceFile(instanceId: string): Promise<Buffer> {
        const response = await this.request.get(
            `/instances/${instanceId}/file`,
            {
                headers: {
                    Accept: 'application/dicom',
                },
            }
        );

        expect(response.status()).toBe(200);

        const contentType = response.headers()['content-type'];
        expect(contentType).toContain('application/dicom');

        return Buffer.from(await response.body());
    }

}
