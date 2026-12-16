import dicomParser from 'dicom-parser';

export function parseDicomFile(buffer: Buffer) {
  const byteArray = new Uint8Array(
    buffer.buffer,
    buffer.byteOffset,
    buffer.byteLength
  );

  const dataSet = dicomParser.parseDicom(byteArray);

  return {
    patientId: dataSet.string('x00100020'),
    patientName: dataSet.string('x00100010'),
    studyInstanceUID: dataSet.string('x0020000d'),
    seriesInstanceUID: dataSet.string('x0020000e'),
    sopInstanceUID: dataSet.string('x00080018'),
    modality: dataSet.string('x00080060'),
    rows: dataSet.uint16('x00280010'),
    columns: dataSet.uint16('x00280011'),
    pixelData: dataSet.elements.x7fe00010,
  };
}


export function extractDicomFromMultipart(responseBuffer: Buffer): Buffer {
  const headerSeparator = Buffer.from('\r\n\r\n');
  const headerEnd = responseBuffer.indexOf(headerSeparator);

  if (headerEnd === -1) {
    throw new Error('Invalid multipart response: MIME headers not found');
  }

  const headers = responseBuffer
    .subarray(0, headerEnd)
    .toString('ascii');

  const contentType = headers.match(/^Content-Type:\s*(.+)$/im)?.[1];

  if (!contentType?.toLowerCase().startsWith('application/dicom')) {
    throw new Error(`Unexpected MIME part content type: ${contentType ?? 'missing'}`);
  }

  const contentLengthHeader = headers.match(/^Content-Length:\s*(\d+)$/im);

  if (!contentLengthHeader) {
    throw new Error('MIME part Content-Length header is missing');
  }

  const contentLength = Number(contentLengthHeader[1]);
  const payloadStart = headerEnd + headerSeparator.length;
  const payloadEnd = payloadStart + contentLength;

  if (responseBuffer.length < payloadEnd) {
    throw new Error('Multipart response contains an incomplete DICOM payload');
  }

  const dicomBuffer = responseBuffer.subarray(payloadStart, payloadEnd);

  if (dicomBuffer.toString('ascii', 128, 132) !== 'DICM') {
    throw new Error('Extracted payload is not a valid DICOM Part 10 file');
  }

  return Buffer.from(dicomBuffer);
}
