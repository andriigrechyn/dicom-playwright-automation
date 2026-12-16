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
