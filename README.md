# DICOM Backend Test Automation

A hands-on backend test automation project demonstrating API testing, DICOM ingestion, metadata validation, resource hierarchy verification, and binary data integrity using Playwright, TypeScript, and Orthanc.

## Project Overview

This project explores automated testing of a DICOM-based medical imaging backend. It uses [Orthanc](https://www.orthanc-server.com/), an open-source DICOM server, as the system under test and [Playwright](https://playwright.dev/) as the API automation framework.

The goal is to build a maintainable, reusable test automation solution that validates critical backend workflows involved in storing and retrieving medical imaging objects.

All test data is synthetic and generated specifically for this project. No real patient information or PHI is used.

## Project Goals

- Automate REST API testing of a DICOM server.
- Validate DICOM object ingestion and metadata integrity.
- Verify Patient → Study → Series → Instance relationships.
- Validate retrieval and binary integrity of stored DICOM objects.
- Implement reusable API clients and maintainable test architecture.
- Expand coverage to negative scenarios and DICOM communication protocols.
- Integrate automated tests into a CI/CD pipeline.

## Technology Stack

| Technology              | Purpose                              |
|-------------------------|--------------------------------------|
| TypeScript              | Test implementation and type safety  |
| Playwright Test         | API automation and assertions        |
| Orthanc                 | DICOM server / system under test     |
| Docker & Docker Compose | Local test environment               |
| Python & pydicom        | Synthetic DICOM test data generation |
| dicom-parser            | Planned DICOM parsing and validation |
| Node.js & npm           | Runtime and dependency management    |
| Git & GitHub            | Version control and project hosting  |

## Project Structure

```text
dicom-playwright-automation/
├── src/
│   ├── clients/                                 # Reusable API clients
│   │   └── orthanc.client.ts                    # Orthanc REST API wrapper
│   └── utils/                                   # Reusable utils
│       └── dicom-parser.ts                      # Dicom perser
├── tests/
│   ├── api/                                     # API test suites
│   │    ├── health.spec.ts                      # DICOM File Parsing
│   │    ├── dicom-parser.spec.ts                # Server availability and version
│   │    ├── ingestion.spec.ts                   # Upload, metadata, duplicates
│   │    ├── hierarchy.spec.ts                   # Patient > Study > Series > Instance
│   │    ├── retrieval.spec.ts                   # Download and binary integrity
│   │    ├── negative.spec.spec.ts               # Negative tests
│   │    ├── metadata-cross-validation.spec.ts   # Metadata validation
│   │    ├── dicomweb-qido.spec.ts
│   │    └── dicomweb-wado.spec.ts
│   └── integration/
│       ├── dicom-echo.spec.ts                   # DICOM DIMSE Connectivity
│       └── dicom-store.spec.ts
├── scripts/
│   └── generate-dicom.py                       # Synthetic DICOM generator
├── test-data/
│   └── dicom/                                  # Generated test files
│       └── synthetic-test.dcm
├── docker-compose.yml                          # Orthanc test environment
├── playwright.config.ts                        # Playwright configuration
├── tsconfig.json                               # TypeScript configuration
├── package.json                                # Dependencies and npm scripts
└── README.md
```

## Implemented Features

### 1. Orthanc API Health Check
- Verify Orthanc server availability.
- Validate successful HTTP response.
- Retrieve and validate server version information.

### 2. DICOM Ingestion
- Upload a synthetic DICOM file through the Orthanc REST API.
- Validate upload response and resource identifiers.
- Verify DICOM metadata, including Patient ID, Patient Name, Modality, and DICOM UIDs.
- Validate duplicate instance handling using the `AlreadyStored` response.

### 3. DICOM Hierarchy Validation
- Validate Patient → Study → Series → Instance relationships.
- Verify parent-child associations through Orthanc REST API resources.
- Confirm that each resource is accessible and correctly indexed.

### 4. DICOM Retrieval and Binary Integrity
- Retrieve stored DICOM instances through the Orthanc REST API.
- Compare original and retrieved file sizes.
- Verify binary equality to detect unintended content changes.

### 5. Negative API Testing
- Validate rejection of malformed DICOM uploads.
- Verify expected error responses for nonexistent instances.
- Validate error handling for nonexistent DICOM file retrieval.

### 6. Independent DICOM Parsing and Metadata Validation
- Integrate dicom-parser to independently parse DICOM files.
- Extract patient, study, series, and instance metadata.
- Validate image dimensions and pixel data presence.
- Cross-validate selected DICOM attributes against Orthanc metadata.

### 7. DICOM DIMSE Integration Testing
- Use DCMTK to establish DICOM associations.
- Automate C-ECHO connectivity verification.
- Automate C-STORE transmission of a DICOM instance.
- Verify successful storage and validate the stored instance metadata through Orthanc.

### 8. DICOMweb Testing

### QIDO-RS — Query based on ID for DICOM Objects

- Retrieve studies using the DICOMweb endpoint.
- Validate DICOM JSON response format and metadata.
- Filter studies by Patient ID.
- Verify empty search results for unknown Patient IDs.

### WADO-RS — Web Access to DICOM Objects

- Retrieve individual DICOM instances using Study, Series, and SOP Instance UIDs.
- Validate multipart response content type.
- Extract the DICOM payload from the multipart response.
- Independently parse and validate retrieved metadata.
- Verify byte-for-byte integrity against the original DICOM fixture.
- Validate HTTP 404 behavior for nonexistent instances.



## Prerequisites

Install the following tools:

- [Node.js](https://nodejs.org/)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- [Python 3](https://www.python.org/)
- [DCMTK](https://dcmtk.org/)
- Git

On macOS, DCMTK can be installed using Homebrew:

```bash
brew install dcmtk
```

Verify the installation:

```bash
echoscu --version
storescu --version
```

## Setup and Installation

### 1. Clone the repository

```bash
git clone https://github.com/andriigrechyn/dicom-playwright-automation.git
cd dicom-playwright-automation
```

### 2. Install Node.js dependencies

```bash
npm install
```

### 3. Set up Python environment

Create and activate a virtual environment:

```bash
python3 -m venv .venv
source .venv/bin/activate
```

Install pydicom:

```bash
python -m pip install --upgrade pip
python -m pip install pydicom
```

### 4. Generate synthetic DICOM test data

```bash
python scripts/generate-dicom.py
```

This generates a synthetic Secondary Capture DICOM object with test patient metadata and pixel data.

### 5. Start Orthanc

Make sure Docker Desktop is running, then execute:

```bash
docker compose up -d
```

Orthanc REST API:

```text
http://localhost:8042
```

DICOM communication port:

```text
localhost:4242
```

The local development configuration disables authentication and binds the ports to localhost. Do not expose this configuration to a public network.

## Running Tests

Run the complete test suite:

```bash
npm test
```

Run API tests:

```bash
npm run test:api
```

Run an individual test:

```bash
npx playwright test tests/api/health.spec.ts
npx playwright test tests/api/ingestion.spec.ts
npx playwright test tests/api/hierarchy.spec.ts
npx playwright test tests/api/retrieval.spec.ts
npx playwright test tests/api/negative.spec.ts
npx playwright test tests/api/dicom-parser.spec.ts
npx playwright test tests/api/metadata-cross-validation.spec.ts
npx playwright test tests/api/dicomweb-qido.spec.ts
npx playwright test tests/api/dicomweb-wado.spec.ts

npx playwright test tests/integration/dicom-echo.spec.ts
npx playwright test tests/integration/dicom-store.spec.ts
```

Run TypeScript validation:

```bash
npm run typecheck
```

Generate and view the HTML test report:

```bash
npm run test:report
```

## Current Test Coverage

| Area                                    | Coverage    |
|-----------------------------------------|-------------|
| Server health                           | Implemented |
| DICOM ingestion                         | Implemented |
| Metadata validation                     | Implemented |
| Duplicate instance handling             | Implemented |
| Patient/Study/Series/Instance hierarchy | Implemented |
| DICOM retrieval                         | Implemented |
| Binary content integrity                | Implemented |
| Negative API scenarios                  | Implemented |
| DICOM parsing and metadata validation   | Implemented |
| DIMSE C-ECHO                            | Implemented |
| DIMSE C-STORE                           | Implemented |
| DICOMweb QIDO-RS                        | Implemented |
| DICOMweb WADO-RS                        | Implemented |
| CI/CD integration                       | Planned     |

## Roadmap / To Do

- [X] **Negative API testing:** Validate malformed DICOM uploads, invalid payloads, and requests for nonexistent resources.
- [X] **DICOM parsing and metadata validation:** Integrate `dicom-parser` to independently inspect DICOM headers and validate selected tags.
- [X] **DIMSE C-ECHO testing:** Introduce DCMTK and automate DICOM association and connectivity verification.
- [X] **DIMSE C-STORE testing:** Automate DICOM instance transmission and validate successful storage.
- [ ] **DICOMweb testing:** Expand coverage to QIDO-RS, WADO-RS, and STOW-RS workflows.
- [ ] **CI/CD integration:** Configure GitHub Actions to start Orthanc, execute automated tests, and publish test reports.
- [ ] **Automated test reporting in CI/CD.:**

## Scope and Limitations

This is a learning and demonstration project focused on backend test automation fundamentals for medical imaging systems.

The current implementation uses Orthanc as the system under test and a synthetic Secondary Capture DICOM object. It demonstrates selected REST API, DIMSE, and DICOMweb workflows.

It does not currently cover:

- STOW-RS storage workflows.
- Clinical image interpretation or diagnostic image validation.
- Multiple imaging modalities and complex transfer syntax scenarios.
- Production PACS interoperability or performance testing.
- Automated CI/CD execution.

The project uses a small synthetic image fixture and is not intended to represent the complexity of a production medical imaging environment.

---

**Author:** Andrii Grechyn  
**GitHub:** [andriigrechyn](https://github.com/andriigrechyn)