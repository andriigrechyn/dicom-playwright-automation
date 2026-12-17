# DICOM Backend Test Automation

A hands-on backend test automation project demonstrating API testing, DICOM ingestion, metadata validation, resource hierarchy verification, and binary data integrity using Playwright, TypeScript, and Orthanc.

## Project Overview

This project explores automated testing of a DICOM-based medical imaging backend. It uses [Orthanc](https://www.orthanc-server.com/), an open-source DICOM server, as the system under test and [Playwright](https://playwright.dev/) as the API automation framework.

The goal is to build a maintainable, reusable test automation solution that validates critical backend workflows involved in storing, querying, and retrieving medical imaging objects.

All test data is synthetic and generated specifically for this project. No real patient information or Protected Health Information (PHI) is used.

## Project Goals

- Automate REST API testing of a DICOM server.
- Validate DICOM object ingestion and metadata integrity.
- Verify Patient → Study → Series → Instance relationships.
- Validate retrieval and binary integrity of stored DICOM objects.
- Implement reusable API clients and maintainable test architecture.
- Test negative scenarios and DICOM communication protocols.
- Validate DICOMweb query, retrieval, and storage workflows.
- Integrate automated tests into a CI/CD pipeline.

## Technology Stack

| Technology              | Purpose                                           |
|-------------------------|---------------------------------------------------|
| TypeScript              | Test implementation and type safety               |
| Playwright Test         | API automation and assertions                     |
| Orthanc                 | DICOM server / system under test                  |
| Docker & Docker Compose | Local test environment                            |
| Python & pydicom        | Synthetic DICOM test data generation              |
| dicom-parser            | Independent DICOM parsing and metadata validation |
| DCMTK                   | DICOM DIMSE communication and integration testing |
| DICOMweb                | QIDO-RS, WADO-RS, and STOW-RS testing             |
| Node.js & npm           | Runtime and dependency management                 |
| Git & GitHub            | Version control and project hosting               |
| GitHub Actions          | Continuous integration                            |

## Project Structure

```text
dicom-playwright-automation/
├── src/
│   ├── clients/
│   │   └── orthanc.client.ts
│   └── utils/
│       └── dicom-parser.ts
├── tests/
│   ├── api/
│   │   ├── health.spec.ts
│   │   ├── ingestion.spec.ts
│   │   ├── hierarchy.spec.ts
│   │   ├── retrieval.spec.ts
│   │   ├── negative.spec.ts
│   │   ├── dicom-parser.spec.ts
│   │   ├── metadata-cross-validation.spec.ts
│   │   ├── dicomweb-qido.spec.ts
│   │   ├── dicomweb-wado.spec.ts
│   │   └── dicomweb-stow.spec.ts
│   └── integration/
│       ├── dicom-echo.spec.ts
│       └── dicom-store.spec.ts
├── scripts/
│   └── generate-dicom.py
├── test-data/
│   └── dicom/
│       └── synthetic-test.dcm
├── .github/
│   └── workflows/
│       └── ci.yml
├── docker-compose.yml
├── playwright.config.ts
├── tsconfig.json
├── package.json
├── package-lock.json
└── README.md
```

## Implemented Features

### 1. Orthanc API Health Check

- Verify Orthanc server availability.
- Validate successful HTTP responses.
- Retrieve and validate server version information.

### 2. DICOM Ingestion

- Upload a synthetic DICOM file through the Orthanc REST API.
- Validate upload responses and resource identifiers.
- Verify DICOM metadata, including Patient ID, Patient Name, Modality, and DICOM UIDs.
- Validate duplicate instance handling using the `AlreadyStored` response.

### 3. DICOM Hierarchy Validation

- Validate Patient → Study → Series → Instance relationships.
- Verify parent-child associations through Orthanc REST API resources.
- Confirm that each resource is accessible and correctly indexed.

### 4. DICOM Retrieval and Binary Integrity

- Retrieve stored DICOM instances through the Orthanc REST API.
- Compare original and retrieved file sizes.
- Verify byte-for-byte equality to detect unintended content changes.

### 5. Negative API Testing

- Validate rejection of malformed DICOM uploads.
- Verify expected error responses for nonexistent instances.
- Validate error handling for nonexistent DICOM file retrieval.

### 6. Independent DICOM Parsing and Metadata Validation

- Integrate `dicom-parser` to independently parse DICOM files.
- Extract patient, study, series, and instance metadata.
- Validate image dimensions and pixel data presence.
- Cross-validate selected DICOM attributes against Orthanc metadata.

### 7. DICOM DIMSE Integration Testing

- Use DCMTK to establish DICOM associations.
- Automate C-ECHO connectivity verification.
- Automate C-STORE transmission of a DICOM instance.
- Verify successful storage and validate stored instance metadata through Orthanc.

### 8. DICOMweb Testing

#### QIDO-RS — Query based on ID for DICOM Objects

- Retrieve studies using the DICOMweb endpoint.
- Validate DICOM JSON response format and metadata.
- Filter studies by Patient ID.
- Verify empty search results for unknown Patient IDs.
- Establish test data prerequisites independently before executing each test.

#### WADO-RS — Web Access to DICOM Objects

- Retrieve individual DICOM instances using Study, Series, and SOP Instance UIDs.
- Validate multipart response content type.
- Extract the DICOM payload from the multipart response.
- Independently parse and validate retrieved metadata.
- Verify byte-for-byte integrity against the original DICOM fixture.
- Validate HTTP 404 behavior for nonexistent instances.

#### STOW-RS — Store Over the Web

- Upload DICOM instances through the DICOMweb STOW-RS endpoint.
- Construct and transmit multipart/related requests.
- Validate successful storage responses and referenced SOP Instance UIDs.
- Verify that stored studies become discoverable through QIDO-RS.

## Continuous Integration

This project uses GitHub Actions to automate validation of the test suite on pushes to `main` and pull requests targeting `main`.

The CI workflow:

- Checks out the repository.
- Sets up Node.js and installs dependencies using `npm ci`.
- Installs DCMTK for DIMSE operations (C-ECHO and C-STORE).
- Provisions a fresh Orthanc DICOM server using Docker Compose.
- Waits for Orthanc to become available before executing tests.
- Runs TypeScript type checking.
- Executes the complete Playwright API and integration test suite.
- Uploads Playwright HTML reports and test results as workflow artifacts.

The workflow uses a fresh Orthanc environment rather than relying on previously stored local data. Tests establish their required data prerequisites to support repeatable execution.

Workflow configuration: `.github/workflows/ci.yml`

GitHub Actions execution is currently undergoing initial hosted-runner validation.

## Prerequisites

Install the following tools:

- [Node.js](https://nodejs.org/)
- npm
- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- [Python 3](https://www.python.org/) — required only for generating the synthetic DICOM fixture.
- [DCMTK](https://dcmtk.org/) — required for DIMSE integration tests.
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
npm ci
```

### 3. Set up Python environment (optional)

This step is only necessary if you want to regenerate the synthetic DICOM fixture.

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

### 4. Generate synthetic DICOM test data (optional)

```bash
python scripts/generate-dicom.py
```

This generates a synthetic Secondary Capture DICOM object containing test patient metadata and pixel data.

Regenerating the fixture creates new DICOM UIDs. Tests derive their expected identifiers from the fixture rather than relying on hardcoded UIDs.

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

Run integration tests:

```bash
npm run test:integration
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
npx playwright test tests/api/dicomweb-stow.spec.ts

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
| DICOMweb STOW-RS                        | Implemented |
| GitHub Actions workflow                 | Configured; hosted-runner validation in progress |

## Roadmap / To Do

- [x] **Negative API testing:** Validate malformed DICOM uploads, invalid payloads, and requests for nonexistent resources.
- [x] **DICOM parsing and metadata validation:** Integrate `dicom-parser` to independently inspect DICOM headers and validate selected tags.
- [x] **DIMSE C-ECHO testing:** Introduce DCMTK and automate DICOM association and connectivity verification.
- [x] **DIMSE C-STORE testing:** Automate DICOM instance transmission and validate successful storage.
- [x] **DICOMweb testing:** Implement QIDO-RS, WADO-RS, and STOW-RS workflows.
- [x] **CI/CD configuration:** Configure GitHub Actions to provision Orthanc, install dependencies, execute automated tests, and publish reports.
- [ ] **CI/CD validation:** Verify successful execution of the complete test suite on GitHub-hosted runners.

## Scope and Limitations

This is a learning and demonstration project focused on backend test automation fundamentals for medical imaging systems.

The current implementation uses Orthanc as the system under test and a synthetic Secondary Capture DICOM object. It demonstrates selected REST API, DIMSE, and DICOMweb workflows.

It does not currently cover:

- Clinical image interpretation or diagnostic image validation.
- Multiple imaging modalities and complex transfer syntax scenarios.
- Production PACS interoperability.
- Comprehensive performance and scalability testing.
- Validation against real-world clinical imaging datasets.

The project uses a small synthetic image fixture and is not intended to represent the complexity of a production medical imaging environment.

---

**Author:** Andrii Grechyn

**GitHub:** [andriigrechyn](https://github.com/andriigrechyn)