# Solaris

Solaris is an enterprise-grade, open-source AI-powered photovoltaic (PV) sizing, load profile analysis, and financial analytics platform. The application combines computer vision for utility bill parsing, geospatial solar irradiance fetching via NASA APIs, dynamic numerical modelling, and 3D visual rendering to assist engineers, installers, and property owners in assessing solar feasibility.

---

## Overview

Solaris delivers end-to-end solar energy estimation by automating the transition from raw utility bills to comprehensive financial and technical feasibility reports. Key capabilities include automated document extraction using multimodal vision model APIs, precise location geocoding, historical solar irradiance retrieval, financial yield modeling (NPV, IRR, Payback Period), and interactive 3D spatial rooftop mapping.

---

## Key Features

- **Automated Bill Parsing**: Extracts monthly electrical consumption, tariff rates, and utility account data directly from uploaded bill imagery using Claude multimodal vision capabilities.
- **Geospatial & Climate Data Integration**: Resolves physical property locations via OpenStreetMap Nominatim and queries NASA POWER historical Global Horizontal Irradiance (GHI) datasets for location-specific solar yield predictions.
- **Advanced Sizing Engine**: Determines optimal system capacity (kWp), estimated annual generation (kWh), grid offset percentages, and rooftop surface area feasibility constraints.
- **Financial Analytics**: Computes capital expenditure (CAPEX), operational maintenance (OPEX), cumulative net savings, Net Present Value (NPV), Internal Rate of Return (IRR), and financial payback period.
- **Consumption Forecasting & Load Profiling**: Features predictive models for 12-month demand projections and load profile categorization based on customer tariff structures.
- **3D Spatial Visualization**: Offers an interactive web-based 3D scene using Three.js and React Three Fiber to display panel configurations and environmental solar paths.
- **Automated PDF Report Generation**: Exports complete technical and financial audit reports directly from the web client.

---

## System Architecture

Solaris uses a microservices topology containerized with Docker:

```
                  +-----------------------------------+
                  |           Client Browser          |
                  |  (React 18 + Vite + Three.js)     |
                  +-----------------+-----------------+
                                    |
                                    v
                  +-----------------+-----------------+
                  |       Nginx Reverse Proxy         |
                  +--------+-----------------+--------+
                           |                 |
                 /api      v                 v     Static / SPA
         +-----------------+---+         +---+-----------------+
         |   Node.js Gateway   |         |  Frontend Web App   |
         | (Express + Multer)  |         | (Static Build/Vite) |
         +--------+------------+         +---------------------+
                  |
     +------------+------------+
     |                         |
     v                         v
+----+--------------------+  +-+-----------------------+
| Python Compute Engine   |  |   MongoDB Database      |
| (FastAPI + NumPy)       |  | (Data Persistence)      |
+-------------------------+  +-------------------------+
```

### Stack Components

| Layer | Technologies |
| :--- | :--- |
| **Frontend UI** | React 18, Vite, Three.js, React Three Fiber, GSAP, Recharts, Tailwind CSS, Lucide React, jsPDF |
| **API Gateway** | Node.js, Express, Axios, Multer, Dotenv |
| **Compute Engine** | Python 3.10+, FastAPI, Uvicorn, NumPy, NumPy-Financial |
| **Third-Party Services** | Anthropic Claude Vision API, NASA POWER API, OpenStreetMap Nominatim |
| **Database** | MongoDB 7 |
| **Infrastructure** | Docker, Docker Compose, Nginx |

---

## Repository Structure

```
Solaris/
├── api/
│   ├── node/                   # Docker environment for Node API
│   ├── python/                 # Python Compute Microservice
│   │   ├── forecasting.py      # Monthly demand prediction algorithm
│   │   ├── load_profile.py     # Tariff archetype load profile handler
│   │   ├── main.py             # FastAPI entry point & endpoints
│   │   ├── solar_engine.py     # Numerical sizing & financial algorithms
│   │   ├── tests/              # Pytest test suite
│   │   ├── Dockerfile          # Container configuration for Python service
│   │   └── requirements.txt    # Python package dependencies
│   ├── routes/                 # Express API router handlers
│   │   └── analyze.js          # Bill analysis and sizing endpoints
│   ├── services/               # Node gateway service integrations
│   │   ├── claudeClient.js     # Anthropic vision API client
│   │   ├── geocoding.js        # OpenStreetMap Nominatim geocoder
│   │   ├── nasaPower.js        # NASA POWER API client
│   │   └── solarEngine.js      # Fallback / gateway calculation module
│   ├── package.json            # Node backend dependencies & scripts
│   └── server.js               # Node server bootstrap file
├── frontend/
│   ├── src/
│   │   ├── components/         # UI components (Upload, 3D Canvas, Charts, Dashboard)
│   │   ├── pages/              # Primary application views
│   │   ├── App.jsx             # React entry component
│   │   └── index.css           # Global stylesheet & Tailwind directives
│   ├── Dockerfile              # Development frontend Dockerfile
│   ├── Dockerfile.prod         # Production multi-stage Nginx Dockerfile
│   ├── package.json            # Frontend JavaScript dependencies
│   └── vite.config.js          # Vite build configuration
├── docker-compose.yml          # Local development stack orchestration
├── docker-compose.prod.yml     # Production multi-container composition
├── nginx.conf                  # Nginx edge server configuration
├── .env.example                # Template for environment variables
└── README.md                   # Project documentation
```

---

## Prerequisites

Ensure the following tools are installed on your host system before proceeding:

- **Docker**: Version 20.10.0 or higher
- **Docker Compose**: Version 2.0.0 or higher
- **Node.js** (for manual setup): Version 18.0.0 or higher
- **Python** (for manual setup): Version 3.10 or higher
- **Git**: Latest release

---

## Environment Configuration

Copy `.env.example` to create a local `.env` configuration file:

```bash
cp .env.example .env
```

### Configuration Parameters

| Variable | Description | Default / Example |
| :--- | :--- | :--- |
| `PORT` | Listening port for the Node Gateway API | `8000` |
| `PYTHON_SERVICE_URL` | Internal network URL for Python FastAPI microservice | `http://python:5000` |
| `MONGODB_URI` | Connection URI for MongoDB database instance | `mongodb://mongo:27017/solaris` |
| `CORS_ORIGINS` | Allowed origins for cross-origin resource sharing | `http://localhost:5173` |
| `VITE_API_PROXY_TARGET` | Proxy target used by Vite development server | `http://node:8000` |
| `ANTHROPIC_API_KEY` | API Key for Claude vision bill extraction (Optional) | `sk-ant-...` |

---

## Installation and Deployment

### Option 1: Development Mode via Docker Compose (Recommended)

To start the full development stack with hot-reloading and volume mounts:

```bash
# Clone the repository
git clone https://github.com/your-org/solaris.git
cd solaris

# Launch services in foreground
docker compose up --build
```

Access services at the following local endpoints:
- **Frontend Web Client**: `http://localhost:5173`
- **Node Gateway API**: `http://localhost:8000`
- **Python Compute Microservice**: `http://localhost:5000`
- **API Documentation (Swagger UI)**: `http://localhost:5000/docs`

### Option 2: Production Deployment via Docker Compose

To deploy a hardened production environment behind an Nginx reverse proxy with MongoDB persistent storage:

```bash
docker compose -f docker-compose.prod.yml up -d --build
```

The application will be accessible on standard Web HTTP Port `80` (or configured reverse proxy interface).

### Option 3: Manual Native Setup

#### 1. Python Compute Service Setup

```bash
cd api/python
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 5000 --reload
```

#### 2. Node Gateway API Setup

```bash
cd api
npm install
npm run dev
```

#### 3. Frontend Web Client Setup

```bash
cd frontend
npm install
npm run dev
```

---

## API Reference Specification

### Node Gateway API

#### 1. Health Probe
- **Endpoint**: `GET /api/health`
- **Response**: `{"status": "ok"}`

#### 2. Analyze Utility Bill
- **Endpoint**: `POST /api/analyze-bill`
- **Content-Type**: `multipart/form-data`
- **Payload**: File field `file` (Image format: JPG, PNG, WebP, GIF)
- **Response**: Extracted utility information, monthly unit breakdown, and estimated tariff details.

#### 3. Sizing & Financial Calculation
- **Endpoint**: `POST /api/calculate`
- **Content-Type**: `application/json`
- **Payload Schema**:
```json
{
  "address": "123 Solar Way, California, USA",
  "monthly_units": [350, 420, 390, 410, 500, 550, 600, 580, 490, 430, 380, 360],
  "tariff_per_unit": 0.15,
  "tariff_category": "residential",
  "rooftop_sqm": 120
}
```

---

### Python Compute Microservice

#### 1. System Metrics Computation
- **Endpoint**: `POST /compute`
- **Payload Schema**:
```json
{
  "annual_kwh": 5000.0,
  "avg_ghi": 5.2,
  "tariff_per_unit": 0.15,
  "self_consumption_ratio": 0.7,
  "export_ratio": 0.3,
  "system_kwp_override": null
}
```

#### 2. Demand Forecasting
- **Endpoint**: `POST /forecast`
- **Payload Schema**:
```json
{
  "monthly_units": [350, 420, 390, 410, 500, 550, 600, 580, 490, 430, 380, 360]
}
```

#### 3. Rooftop Constraint Validation
- **Endpoint**: `POST /validate-rooftop`
- **Payload Schema**:
```json
{
  "num_panels": 16,
  "rooftop_sqm": 40.0
}
```

---

## Testing and Quality Assurance

### Running Python Unit Tests

The numerical compute engine includes automated tests covering solar sizing formulas, load profiling, financial metric generation, and boundary condition handling.

To execute tests via `pytest`:

```bash
cd api/python
pytest
```

---

## Contributing

Contributions to Solaris are welcome. Please observe the following workflow when proposing modifications:

1. **Fork the Repository**: Create a personal fork on GitHub.
2. **Create a Feature Branch**: `git checkout -b feature/your-feature-name`
3. **Commit Changes**: Follow conventional commit messages (`feat:`, `fix:`, `docs:`, `test:`).
4. **Ensure Test Coverage**: Run `pytest` and verify local container builds complete cleanly.
5. **Submit a Pull Request**: Open a pull request against the `main` branch with detailed release notes.

---

## License

This project is licensed under the terms of the MIT License. Refer to the [LICENSE](LICENSE) file for complete details.

---

## Acknowledgments

- **NASA POWER Project**: Solar irradiance datasets provided by the NASA Prediction Of Worldwide Energy Resources (POWER) project.
- **OpenStreetMap**: Geocoding services powered by Nominatim OpenStreetMap data.
- **Anthropic**: Multimodal vision support powered by Claude APIs.
