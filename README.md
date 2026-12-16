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
│   │    └── metadata-cross-validation.spec.ts   # Metadata validation
│   └── integration/
│       └── dicom-echo.spec.ts                   # DICOM DIMSE Connectivity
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

## Prerequisites

Install the following tools:

- [Node.js](https://nodejs.org/)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- Python 3
- Git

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
| DICOMweb                                | Planned     |
| CI/CD integration                       | Planned     |

## Roadmap / To Do

- [X] **Negative API testing:** Validate malformed DICOM uploads, invalid payloads, and requests for nonexistent resources.
- [X] **DICOM parsing and metadata validation:** Integrate `dicom-parser` to independently inspect DICOM headers and validate selected tags.
- [X] **DIMSE C-ECHO testing:** Introduce DCMTK and automate DICOM association and connectivity verification.
- [X] **DIMSE C-STORE testing:** Automate DICOM instance transmission and validate successful storage.
- [ ] **DICOMweb testing:** Expand coverage to QIDO-RS, WADO-RS, and STOW-RS workflows.
- [ ] **CI/CD integration:** Configure GitHub Actions to start Orthanc, execute automated tests, and publish test reports.

## Scope and Limitations

This is a learning and demonstration project focused on backend test automation fundamentals for medical imaging systems.

The current implementation uses Orthanc's REST API and a synthetic Secondary Capture DICOM object. It does not yet implement DIMSE, DICOMweb, clinical imaging validation, or production PACS testing.

The roadmap reflects planned work, not currently implemented functionality.

---

**Author:** Andrii Grechyn  
**GitHub:** [andriigrechyn](https://github.com/andriigrechyn)