# SaaS Platform CLI Agent

A comprehensive CLI tool for automating the deployment, configuration, and monitoring of a multi-tenant SaaS platform.

## Features

- **Microservice Architecture**: Manages services including messaging, CRM, workflow engine, AI lead scoring, dynamic deal scoring, next-best-action engine, anomaly detection, tenant management, and calendar management
- **Infrastructure Automation**: Terraform integration with AWS
- **Docker Compose Orchestration**: Container management
- **Health Monitoring**: Real-time service health checks with auto-healing
- **Anomaly Detection**: Advanced monitoring with alerting capabilities
- **Multi-tenant Configuration**: Tenant-specific deployments and management

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd saas_cli_agent
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

3. Install the CLI tool:
```bash
pip install -e .
```

## Configuration

Create a `.env` file based on the `.env.example`:
```bash
cp .env.example .env
```

Then update the values in `.env` with your actual configuration.

## Usage

### Deploy the Platform

Deploy the full platform with infrastructure:
```bash
saas-cli deploy --full
```

Deploy only services (skip infrastructure):
```bash
saas-cli deploy
```

Deploy for a specific tenant:
```bash
saas-cli deploy --tenant-id tenant123
```

### Monitor the Platform

Start continuous monitoring:
```bash
saas-cli monitor
```

Check current status:
```bash
saas-cli monitor status
```

View current alerts:
```bash
saas-cli monitor alerts
```

### Scale Services

Scale a service to a specific number of replicas:
```bash
saas-cli scale messaging-service 3
```

Enable autoscaling for a service:
```bash
saas-cli scale autoscale --enable --service crm-service --min 2 --max 10 --cpu-threshold 70
```

Check scaling status:
```bash
saas-cli scale status crm-service
```

### Repair Services

Repair an unhealthy service:
```bash
saas-cli repair messaging-service
```

Auto-heal all unhealthy services:
```bash
saas-cli repair auto-heal
```

Rollback a service to previous version:
```bash
saas-cli repair rollback-service messaging-service
```

### Detect Anomalies

Run anomaly detection:
```bash
saas-cli detect-anomalies
```

Check specific service for anomalies:
```bash
saas-cli detect-anomalies --service crm-service
```

Generate anomaly report:
```bash
saas-cli detect-anomalies report
```

Configure alerts:
```bash
saas-cli detect-anomalies configure-alerts --webhook https://hooks.slack.com/... --email admin@example.com
```

## Architecture

The CLI agent manages a microservice architecture with:

- **Event Bus**: Message queuing with AWS SQS/SNS
- **API Gateway**: Centralized API management with AWS API Gateway
- **Tenant Management**: Isolated tenant environments
- **Core Services**:
  - messaging-service
  - crm-service
  - workflow-engine
  - ai-lead-scoring
  - dynamic-deal-scoring
  - next-best-action-engine
  - anomaly-detection-service
  - tenant-management-service
  - calendar-management-service

## Monitoring Metrics

- Service uptime (threshold: 99.8%)
- Event bus queue depth (threshold: <500)
- API response latency (threshold: <2s)
- AI model drift (threshold: <5% accuracy loss)
- Workflow error rate (threshold: <3%)

## Logging and Audit Trail

All operations are logged to the `./logs` directory with:
- General logs: `saas_cli_agent_YYYYMMDD.log`
- Audit trail: `audit_trail_YYYYMMDD.log`

## Development

To run the CLI in development mode:
```bash
python -m saas_cli_agent.main [command]
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License