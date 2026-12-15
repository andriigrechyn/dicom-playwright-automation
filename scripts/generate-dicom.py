from pathlib import Path
from datetime import datetime
from pydicom import Dataset, FileDataset, FileMetaDataset
from pydicom.uid import (
    ExplicitVRLittleEndian,
    SecondaryCaptureImageStorage,
    generate_uid,
)

OUTPUT_DIR = Path("test-data/dicom")
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

# Generate unique identifiers for this DICOM object.
study_uid = generate_uid()
series_uid = generate_uid()
sop_uid = generate_uid()
implementation_uid = generate_uid()

# DICOM file metadata.
file_meta = FileMetaDataset()
file_meta.MediaStorageSOPClassUID = SecondaryCaptureImageStorage
file_meta.MediaStorageSOPInstanceUID = sop_uid
file_meta.TransferSyntaxUID = ExplicitVRLittleEndian
file_meta.ImplementationClassUID = implementation_uid

# Create the DICOM dataset.
ds = FileDataset(
    None,
    {},
    file_meta=file_meta,
    preamble=b"\0" * 128,
)

now = datetime.now()

# Patient information: entirely synthetic.
ds.PatientName = "TEST^PATIENT"
ds.PatientID = "SYNTHETIC-001"
ds.PatientBirthDate = "19900101"
ds.PatientSex = "O"

# Study information.
ds.StudyInstanceUID = study_uid
ds.StudyDate = now.strftime("%Y%m%d")
ds.StudyTime = now.strftime("%H%M%S")
ds.StudyDescription = "Synthetic QA Test Study"
ds.AccessionNumber = "QA-ACCESSION-001"

# Series information.
ds.SeriesInstanceUID = series_uid
ds.SeriesNumber = 1
ds.Modality = "OT"
ds.SeriesDescription = "Synthetic Secondary Capture"

# Instance information.
ds.SOPClassUID = SecondaryCaptureImageStorage
ds.SOPInstanceUID = sop_uid
ds.InstanceNumber = 1

# Minimal valid grayscale pixel data: 2x2 pixels.
ds.SamplesPerPixel = 1
ds.PhotometricInterpretation = "MONOCHROME2"
ds.Rows = 2
ds.Columns = 2
ds.BitsAllocated = 8
ds.BitsStored = 8
ds.HighBit = 7
ds.PixelRepresentation = 0
ds.PixelData = bytes([0, 64, 128, 255])

# Required character encoding.
ds.is_little_endian = True
ds.is_implicit_VR = False

output_file = OUTPUT_DIR / "synthetic-test.dcm"
ds.save_as(output_file, enforce_file_format=True)

print(f"DICOM file generated: {output_file}")
print(f"Patient ID: {ds.PatientID}")
print(f"Study UID: {ds.StudyInstanceUID}")
print(f"Series UID: {ds.SeriesInstanceUID}")
print(f"SOP Instance UID: {ds.SOPInstanceUID}")
