# UFC Scraper Service

A NestJS-based microservice that scrapes UFC event data from [ufcstats.com](http://ufcstats.com) and sends it to a business logic API. This service runs as an AWS Lambda function and is automatically deployed via GitHub Actions.

## 📋 Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Usage](#usage)
- [API Endpoints](#api-endpoints)
- [Testing](#testing)
- [Deployment](#deployment)
- [Project Structure](#project-structure)
- [Troubleshooting](#troubleshooting)
- [License](#license)

## 🎯 Overview

This service scrapes UFC event data including:

- **Completed Events**: Past UFC events with fight results
- **Upcoming Events**: Scheduled UFC events
- **Event Details**: Detailed fight information including:
  - Event name, date, and location
  - Fight results (winner, method, round, time)
  - Fighter statistics (knockdowns, strikes, takedowns, submissions)
  - Weight classes
  - Performance bonuses (Fight of the Night, Performance of the Night, etc.)
  - Championship fight indicators

The service runs daily via AWS Lambda and automatically sends scraped data to your business logic API.

## 🏗️ Architecture

```
┌─────────────────────┐
│  AWS Lambda         │  (Runs daily via EventBridge)
│  - Scraper Service  │
│  - Scrapes data     │
│  - Sends to API     │
└──────────┬──────────┘
           │ HTTP POST
           ▼
┌─────────────────────┐
│  Business Logic API │  (Your Main NestJS App)
│  - Receives data    │
│  - Processes        │
│  - Saves to DB      │
└─────────────────────┘
```

### Flow

1. **AWS EventBridge** triggers Lambda function daily (configurable schedule)
2. **Lambda Handler** (`src/lambda.ts`) creates NestJS application context
3. **ScrapperService** scrapes completed and upcoming events
4. **Data is sent** to your business logic API via HTTP POST
5. **Business Logic API** processes and saves data to database

## ✨ Features

- ✅ Scrapes completed UFC events
- ✅ Scrapes upcoming UFC events
- ✅ Extracts detailed event and fight information
- ✅ Retry logic with exponential backoff (3 attempts)
- ✅ Automatic daily execution via AWS Lambda
- ✅ CI/CD pipeline with GitHub Actions
- ✅ Unit tests with Jest
- ✅ Error handling and logging
- ✅ RESTful API endpoints for manual testing

## 🛠️ Tech Stack

- **Framework**: [NestJS](https://nestjs.com/) (v11.0.1)
- **Language**: TypeScript
- **HTTP Client**: [Axios](https://axios-http.com/) via `@nestjs/axios`
- **HTML Parsing**: [Cheerio](https://cheerio.js.org/)
- **Testing**: [Jest](https://jestjs.io/)
- **Deployment**: AWS Lambda
- **CI/CD**: GitHub Actions
- **Runtime**: Node.js 22.x

## 📦 Prerequisites

- Node.js 22.x or higher
- npm or yarn
- AWS Account (for Lambda deployment)
- GitHub Account (for CI/CD)
- Business Logic API endpoint (to receive scraped data)

## 🚀 Installation

### 1. Clone the repository

```bash
git clone https://github.com/davidisikwe/ufc-scrapper.git
cd ufc-scrapper
```

### 2. Install dependencies

```bash
npm install
```

### 3. Build the project

```bash
npm run build
```

## ⚙️ Configuration

### Environment Variables

Create a `.env` file in the root directory (for local development):

```env
# Business Logic API Configuration
BUSINESS_LOGIC_API_URL=https://your-api.com/events/sync
API_KEY=your-secret-api-key

# Optional: Port for local development
PORT=3002
```

### AWS Lambda Environment Variables

Set these in your Lambda function configuration:

- `BUSINESS_LOGIC_API_URL`: Your business logic API endpoint URL
- `API_KEY`: Secret key for API authentication

## 💻 Usage

### Local Development

Start the development server:

```bash
npm run start:dev
```

The API will be available at `http://localhost:3002`

### Production Mode

```bash
npm run start:prod
```

### Manual Testing

You can test the scraper locally by calling the API endpoints (see [API Endpoints](#api-endpoints) below).

## 📡 API Endpoints

### Get Completed Events

```http
GET /scrapper/past
```

**Response:**

```json
{
  "success": true,
  "data": [
    {
      "name": "UFC 321: Aspinall vs. Gane",
      "date": "October 25, 2025",
      "location": "Abu Dhabi, Abu Dhabi, United Arab Emirates",
      "eventUrl": "http://ufcstats.com/event-details/7956f026e2672c47"
    }
  ],
  "count": 15,
  "timestamp": "2025-01-27T10:00:00.000Z"
}
```

### Get Upcoming Events

```http
GET /scrapper/upcoming
```

**Response:**

```json
{
  "success": true,
  "data": [
    {
      "name": "UFC 322: Pereira vs. Ankalaev",
      "date": "November 15, 2025",
      "location": "New York, New York, USA",
      "eventUrl": "http://ufcstats.com/event-details/8944a0f9b2f0ce6d"
    }
  ],
  "count": 10,
  "timestamp": "2025-01-27T10:00:00.000Z"
}
```

### Get Event Details

```http
GET /scrapper/event-details?url=http://ufcstats.com/event-details/7956f026e2672c47
```

**Response:**

```json
{
  "success": true,
  "data": {
    "eventName": "UFC 321: Aspinall vs. Gane",
    "date": "October 25, 2025",
    "location": "Abu Dhabi, Abu Dhabi, United Arab Emirates",
    "fights": [
      {
        "winner": "Tom Aspinall",
        "fighterA": "Tom Aspinall",
        "fighterB": "Ciryl Gane",
        "kd": { "fighterA": 0, "fighterB": 0 },
        "str": { "fighterA": 11, "fighterB": 18 },
        "td": { "fighterA": 1, "fighterB": 1 },
        "sub": { "fighterA": 1, "fighterB": 0 },
        "weightClass": "Heavyweight",
        "method": "SUB",
        "methodDetails": "Rear Naked Choke",
        "round": 2,
        "time": "2:48",
        "isChampionship": false,
        "bonuses": ["perf"]
      }
    ]
  },
  "timestamp": "2025-01-27T10:00:00.000Z"
}
```

## 🧪 Testing

### Run all tests

```bash
npm test
```

### Run tests in watch mode

```bash
npm run test:watch
```

### Run tests with coverage

```bash
npm run test:cov
```

### Test Structure

- Unit tests are located in `*.spec.ts` files
- Tests use Jest with mocked dependencies
- HttpService is mocked for HTTP requests
- Cheerio is used for HTML parsing in tests

## 🚢 Deployment

### AWS Lambda Deployment

This project is automatically deployed to AWS Lambda via GitHub Actions.

#### Manual Deployment (if needed)

1. **Build the project:**

   ```bash
   npm run build
   ```

2. **Install production dependencies only:**

   ```bash
   npm prune --production
   ```

3. **Create deployment package:**

   ```bash
   zip -r scraper.zip dist node_modules package.json
   ```

4. **Upload to Lambda:**
   ```bash
   aws lambda update-function-code \
     --function-name ufc-scraper-service \
     --zip-file fileb://scraper.zip
   ```

#### Lambda Configuration

- **Handler**: `lambda.handler`
- **Runtime**: Node.js 22.x
- **Timeout**: 15 minutes (900 seconds)
- **Memory**: 512 MB (or higher if needed)

#### EventBridge Schedule

The Lambda function is triggered daily via AWS EventBridge. Configure the schedule in AWS EventBridge Console:

- **Rule Name**: `daily-ufc-scrape`
- **Schedule**: `cron(0 10 * * ? *)` (10 AM UTC daily)
- **Target**: Your Lambda function

### GitHub Actions CI/CD

The project includes a GitHub Actions workflow (`.github/workflows/deploy.yml`) that:

1. Runs tests before deployment
2. Builds the project
3. Creates deployment package
4. Deploys to AWS Lambda

#### Required GitHub Secrets

Set these in your GitHub repository settings (Settings → Secrets and variables → Actions):

- `AWS_ROLE_ARN`: AWS IAM role ARN for Lambda deployment

#### Workflow Triggers

The workflow runs automatically on:

- Push to `main` branch

## 📁 Project Structure

```
ufc-scrapper/
├── .github/
│   └── workflows/
│       └── deploy.yml          # GitHub Actions CI/CD workflow
├── src/
│   ├── lambda.ts               # AWS Lambda handler
│   ├── main.ts                 # NestJS application entry point
│   ├── app.module.ts           # Root application module
│   ├── app.controller.ts       # Root controller
│   ├── app.service.ts          # Root service
│   └── scrapper/
│       ├── scrapper.module.ts  # Scrapper module
│       ├── scrapper.service.ts # Scraping logic
│       ├── scrapper.controller.ts # API endpoints
│       ├── scrapper.service.spec.ts # Unit tests
│       └── scrapper.controller.spec.ts # Controller tests
├── test/                       # E2E tests
├── dist/                       # Compiled output (gitignored)
├── node_modules/               # Dependencies (gitignored)
├── package.json                # Dependencies and scripts
├── tsconfig.json               # TypeScript configuration
├── nest-cli.json               # NestJS CLI configuration
├── .gitignore                  # Git ignore rules
└── README.md                   # This file
```

## 🔧 Troubleshooting

### Lambda Function Issues

**Issue**: Handler not found

- **Solution**: Ensure handler is set to `lambda.handler` in Lambda configuration

**Issue**: Timeout errors

- **Solution**: Increase Lambda timeout to 15 minutes

**Issue**: Memory errors

- **Solution**: Increase Lambda memory allocation (512 MB → 1024 MB)

### Scraping Issues

**Issue**: Network errors

- **Solution**: The service includes automatic retry logic (3 attempts with exponential backoff)

**Issue**: HTML structure changes

- **Solution**: Update CSS selectors in `scrapper.service.ts` if the website structure changes

### Deployment Issues

**Issue**: GitHub Actions workflow fails

- **Solution**:
  - Verify `AWS_ROLE_ARN` secret is set correctly
  - Check AWS region matches your Lambda function region
  - Ensure Lambda function name matches in workflow file

**Issue**: Tests fail in CI/CD

- **Solution**: Run tests locally first: `npm test`

## 📝 Development

### Code Formatting

```bash
npm run format
```

### Linting

```bash
npm run lint
```

### Building

```bash
npm run build
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is private and unlicensed.

## 🔗 Related Projects

- [NestJS Documentation](https://docs.nestjs.com)
- [AWS Lambda Documentation](https://docs.aws.amazon.com/lambda/)
- [GitHub Actions Documentation](https://docs.github.com/en/actions)

## 📧 Support

For issues and questions, please open an issue in the GitHub repository.

---

**Built with ❤️ using NestJS**
