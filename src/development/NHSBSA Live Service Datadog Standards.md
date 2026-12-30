# NHSBSA Live Service Datadog Standards

NHSBSA Live Service Datadog Standards

**DRAFT FOR REVIEW**

Version 1.0 – proposed rewrite  
December 2026

# Table of Contents

# Appendix A – Summary of Changes

This appendix summarises the key changes made to the original v0.2 standard to produce v1.0. It also highlights areas that require review, confirmation or agreement before the revised standard is approved.

| Area | Summary of changes | Change type | What needs reviewing |
| --- | --- | --- | --- |
| **Document control** | Updated document ownership and approval details and introduced a formal review cycle. | Expanded guidance | Confirm document author, owner, approvers and review frequency. |
| **Introduction and scope** | Removed Cloud V1/V2-specific instructions and outdated Datadog instance references. Clarified the purpose and scope of the standard. | Expanded guidance | Confirm the current Datadog organisation, site and account arrangements. |
| **Monitoring systems and responsibilities** | Expanded responsibilities and introduced a monitoring lifecycle covering service onboarding, releases, incidents and retirement. | Expanded guidance | Confirm operational and technical ownership for monitor setup, maintenance, investigation and approval. |
| **Monitoring principles** | Added guidance covering actionable alerts, warning and critical thresholds, recovery notifications, tagging and reducing alert noise. | New content | Confirm alert routing, on-call arrangements, escalation paths and P1/P2 notification expectations. |
| **Service tagging** | Introduced consistent service and organisational tagging requirements to support monitoring, filtering and reporting. | New content | Confirm mandatory tags and approved values, including `service`, `service_line`, `business_service`, `department`, `directorate_group` and `directorate`. Confirm environment values of `pro`, `stg`, `tst` and `dev`. |
| **Infrastructure monitoring** | Retained CPU, memory, disk, ALB, cloud-event and network monitoring. Added ECS task health, desired versus running task counts, restarts and architecture-aware monitoring. | Expanded guidance | Validate proposed thresholds against service baselines. Confirm which VPN, HSCN/N3, PSN and Direct Connect connections remain relevant and who owns their monitoring.Added method column. |
| **Application monitoring** | Retained availability, synthetic monitoring, errors, dependencies and log delivery. Added APM, performance monitoring and business-critical asynchronous processing. | Expanded guidance | Confirm expectations for APM and distributed tracing adoption, including any exceptions and associated responsibilities.Added method column. |
| **Log ingestion standards** | Introduced a dedicated section covering structured logging, logging libraries, log levels, metadata, correlation, data protection, Datadog pipelines, indexing, ingestion volume and retention. | New content | Confirm log retention and archive requirements, production and non-production differences, access controls and ownership of ingestion, indexing and cost management. |
| **Security monitoring** | Retained existing security event categories, clarified Security Operations responsibilities and identified legacy tooling references. | Expanded guidance | Confirm whether OSSEC and <http://Tenable.io>  remain current and approved, or identify their replacements. |
| **SLOs and service availability** | Introduced guidance for measuring service availability and reliability through Service Level Objectives. | New content | Confirm whether the proposed service availability tiers and SLO approach should be included in this standard or maintained separately. |
| **Review and maintenance** | Introduced ongoing monitoring reviews, incident feedback, alert quality reviews and the retirement of obsolete monitors and log processing rules. | New content | Confirm who is responsible for carrying out and recording periodic reviews and ensuring resulting actions are followed up. |

# Document Control

|  |  |
| --- | --- |
| **Field** | **Value** |
| Document title | NHSBSA Live Service Monitoring & Alerting Standard |
| Document status | Draft for review |
| Version | 1.0 (proposed) |
| Project identifier | NHSBSA Live Service Monitoring & Alerting |
| Author | Jamie Wilkins |
| Document owner | Ryan Menzies |
| Client | Internal |
| Review cycle | At least annually and following significant changes to the monitoring platform, hosting architecture or operational model |

## **​Revision History**

|  |  |  |  |
| --- | --- | --- | --- |
| **Version** | **Date** | **Summary of changes** | **Author** |
| 0.1 | June 2019 | Original document created. | Chris Suter |
| 0.2 | February 2022 | Updated monitoring requirements and escalation paths. | Jamie Wilkins |
| 1.0 (draft) | 8 December 2026 | Rewritten to modernise infrastructure, application, alerting and security guidance; adds log ingestion standards and review requirements. | Ryan Menzies |

## Approvals

|  |  |  |  |
| --- | --- | --- | --- |
| **Approver / role** | **Approval responsibility** | **Date** | Approver Name |
| Live Services Lead | Document ownership and operational approval | Pending |  |
| Platform Engineering representative | Infrastructure and platform monitoring review | Pending |  |
| Security Operations representative | Security monitoring and protective monitoring review | Pending |  |
| Development Lead | Development , Architecture and design approval, where required | Pending |  |

# 1. Introduction

This document defines the baseline monitoring and alerting requirements for NHSBSA live services and their supporting infrastructure.

It provides a consistent approach for Digital Live Services, Delivery Teams, Platform Engineering and Security Operations to detect issues, assess impact and route alerts to the appropriate teams.

The standard establishes minimum requirements, with services responsible for identifying additional business-critical functions, integrations, dependencies and user journeys.

It applies to production services using Datadog as the approved monitoring platform. Where alternative approved tools are used, equivalent monitoring arrangements must be documented.

# 2. Principles and Standards

Monitoring must provide meaningful insight into service availability, reliability, performance, dependencies and security, supporting proactive detection and investigation while minimising unnecessary alert noise.

- Focus on user and business outcomes, not just infrastructure health.
- Use layered monitoring across infrastructure, applications, synthetic journeys, performance, logs and security.
- Ensure every alert has a clear purpose, owner, actionable response and notification route.
- Set thresholds and evaluation windows based on service baselines, demand and business impact.
- Apply consistent service and environment tags across monitors, dashboards, logs and traces.
- Avoid duplicate monitors unless they provide distinct diagnostic or escalation value.
- Monitor critical dependencies, including APIs, databases, queues, identity and network services.
- Test monitoring, alerting, notifications and recovery behaviour during onboarding and material releases.

## 2.1 Alert quality and notification

Use clear monitor names identifying the service, component and detected condition.

Alerts must include the trigger, affected service/environment, relevant links and required action.

Route alerts to the agreed operational or technical owner. Security alerts must follow SecOps processes.

Use warning, critical and recovery thresholds where appropriate.

Ensure notifications reflect business impact. Monitor priority does not determine incident severity.

Align live notifications with agreed on-call and escalation arrangements, maintaining the P1/P2 notification expectation.

## 2.2 Tagging and Service Identification

Consistent tagging is essential to maintaining an effective and manageable Datadog monitoring environment. It enables telemetry to be grouped, filtered and analysed consistently across services, infrastructure, applications, logs, traces, monitors and dashboards.

All services onboarded into Datadog must follow the agreed NHSBSA tagging convention. Tags must be applied consistently wherever supported to provide clear identification of the technical service, its wider business service and the organisational areas responsible for its delivery and support.

### 2.2.1 NHSBSA Service and Organisational Tags

The following tags define the standard NHSBSA service and organisational hierarchy.

|  |  |  |
| --- | --- | --- |
| **Tag** | **Example value** | **Purpose** |
| service | vacancy | Identifies the individual technical service or application component. |
| service\_line | nhs-jobs | Identifies the service line the component belongs to. |
| business\_service | nhs-jobs | Identifies the wider business service supported. |
| department | workforce | Identifies the owning department. |
| directorate\_group | digital-support | Identifies the directorate group. |
| directorate | ddat | Identifies the directorate. |


These values are illustrative and must reflect the agreed NHSBSA service ownership and organisational structure.

### 2.2.2 Environment Tags

All monitored services and associated telemetry must include an environment tag to identify the environment from which the data originates.

The following environment values must be used consistently:

|  |  |  |
| --- | --- | --- |
| **Tag** | **Example value** | **Purpose** |
| env | pro | Production environment |
| env | stg | Staging environment |
| env | tst | Test environment |
| env | dev | Development environment |


Environment values must use the specified lowercase abbreviations. Alternative names or variations must not be introduced without agreement, as inconsistent environment tagging can affect filtering, dashboards, monitor configuration and reporting.

### 2.2.3 Tagging Requirements

The following requirements apply to all services onboarded into Datadog:

- **Consistency:** Use the agreed tag keys and values across all services and environments.
- **Coverage:** Apply the relevant tags to infrastructure, applications, logs, traces, monitors and dashboards wherever supported.
- **Service identification:** The service tag must identify the individual technical component, rather than simply repeating the wider business service name.
- **Ownership:** Organisational tags must accurately reflect the agreed service ownership hierarchy.
- **Environment separation:** All telemetry must be identifiable by its originating environment using the approved env values.
- **Standardisation:** Tag keys and values must use lowercase characters and the agreed naming convention.
- **Maintenance:** Tags must be reviewed and updated when services are renamed, restructured, transferred or change ownership.

### 2.2.4 Implementation and Validation

Delivery Teams and Platform Engineering must ensure that the appropriate tags are configured as part of service onboarding and monitoring implementation.

Digital Support should use these standards when reviewing existing Datadog configurations and identifying opportunities to improve consistency.

Tagging should be validated periodically to identify:

- Missing mandatory tags.
- Incorrect or inconsistent tag values.
- Services using alternative environment names.
- Differences in tagging between infrastructure, logs and APM traces.
- Incorrect or outdated organisational ownership information.

Any identified gaps should be recorded and prioritised through the agreed Datadog improvement process.

## **2.3 Service Level Objectives (SLOs)**

Service Level Objectives (SLOs) provide measurable targets for service reliability and availability. They help assess service health, identify reliability issues and prioritise improvements.

SLOs should be configured in Datadog where suitable monitoring data is available and should reflect the business and operational requirements of each service.

### **2.3.1 Availability Targets**

The following tiers provide a baseline for categorising service availability requirements.

| Tier | Availability target |
| --- | --- |
| Platinum | 99.9% |
| Gold | 99.0% |
| Silver | 98.0% |
| Bronze | 97.0% |

Each service should be assigned an appropriate tier based on its business criticality and agreed service requirements.

### **2.3.2 SLO Measurement**

SLOs should use appropriate Service Level Indicators (SLIs) to measure performance against agreed targets. These may include:

- Availability and successful requests.
- Application error rates.
- Response times and performance.
- Successful completion of business-critical processes.

Measurements should use reliable monitoring data and reflect the experience of the service consumer wherever possible.

### **2.3.3 Error Budgets and Alerting**

Error budgets represent the permitted level of unreliability within an SLO measurement period.

Datadog should provide visibility of SLO performance and, where appropriate, alert on:

- SLO breaches.
- Rapid error budget consumption.
- Significant deterioration in service reliability.

SLO alerts should complement existing monitors and provide clear information about the affected service and environment.

### **2.3.4 Review and Maintenance**

SLOs should be reviewed periodically and following significant service changes or incidents. Reviews should consider target suitability, historical performance, recurring issues and opportunities to improve reliability.

Changes to SLO targets or measurement definitions must be agreed with the relevant service owner and documented.

## 2.4 Datadog Agent Version Management

Datadog Agent versions should be kept consistent across production services wherever possible to ensure reliable and consistent monitoring.

Running different versions can introduce inconsistencies in metric collection, log processing, APM functionality and integration support. It can also mean that some services miss out on important bug fixes, security updates and new functionality.

Recommendations:

- **Standardisation**: Agree a standard, approved Agent version for production services.
- **Centralised management**: Propose that Datadog Agent version management, including upgrades and maintenance, is owned by Platform Engineering as a centrally managed service, rather than individual delivery teams managing their own versions.
- **Regular updates**: Establish a regular review and upgrade cycle to ensure Agents remain supported and benefit from the latest fixes and improvements.
- **Version visibility**: Maintain central visibility of Agent versions across all services, highlighting outdated versions and any inconsistencies.
- **Exceptions**: Where services cannot adopt the approved version, technical constraints and reasons should be documented and agreed.
- **Non-production environments**: Where appropriate, non-production environments should follow the same version standard to minimise differences between environments and support more representative testing.

The aim is to reduce version drift, simplify troubleshooting, improve security and provide a consistent approach to Datadog monitoring across all services.

# 3. Systems and Responsibilities

Datadog is the central monitoring and observability platform for supported NHSBSA services. Tenable and other approved security tools may provide vulnerability and security information; ownership and escalation for those events remain with Security Operations.

Digital Live Services works with Delivery Teams and Platform Engineering to establish and maintain production monitoring. Monitoring ownership must be agreed during service onboarding and reviewed when service architecture, dependencies or operational responsibilities change.

## 3.1 Responsibilities

|  |  |
| --- | --- |
| **Team / role** | **Expected responsibilities** |
| Digital Live Services | Define operational monitoring requirements; review production monitors and dashboards; validate alert usefulness and routing; monitor service health; coordinate incident investigation and operational improvements. |
| Delivery Teams | Instrument applications; provide meaningful logs, metrics and traces; identify business-critical journeys and dependencies; supply thresholds and runbooks; test monitoring changes during releases; remediate application monitoring gaps. |
| Platform Engineering | Provide and maintain platform/infrastructure telemetry, integrations and agent/platform configuration; support infrastructure monitor setup; advise on platform-level thresholds and events. |
| Security Operations | Define security monitoring requirements; own security event triage and escalation; advise on protective monitoring, vulnerability and endpoint/security tooling. |
| Service owner / product owner | Confirm service criticality, business impact, operating hours, key journeys, service dependencies and required escalation contacts. |


## 3.2 Lifecycle

- During onboarding, agree the service scope, ownership, critical user journeys, dependencies, monitoring requirements and escalation routes.
- Before go-live, configure and test the agreed monitors, dashboards, log ingestion and synthetic checks.
- For each material release, assess whether monitoring, alert thresholds, log fields, dependencies or synthetic journeys need to change.
- Following incidents and service reviews, capture monitoring gaps and improvement actions, assign an owner and track them through the agreed improvement process.
- Remove or amend obsolete monitors when services, components or dependencies are retired. Changes must not silently remove coverage for a live service.

# 4. Infrastructure

Infrastructure monitoring must detect resource pressure, component failure, capacity constraints and platform or network events that could affect service availability or performance.

The thresholds below retain the original document's 90% CPU, memory and disk starting points where relevant. They must be validated against service baselines and workload behaviour before adoption. A sustained threshold or a rate-of-change condition may be more useful than a single short-lived breach.

|  |  |  |  |  |
| --- | --- | --- | --- | --- |
| **Monitor** | **Purpose** | **Trigger / guidance** | **Responsibility** | Method |
| ECS CPU utilisation | Detect sustained CPU pressure that could affect task performance or availability. | Initial guide: \>90% sustained over 15 minutes. Validate against normal utilisation, scaling behaviour and service load. | Platform Engineering / Delivery Team, with Digital Live Services operational visibility. | Dashboard |
| ECS memory utilisation | Detect sustained memory pressure and risk of task termination or instability. | Initial guide: \>90% sustained over 15 minutes. Also monitor task exits/restarts and memory-related failures. | Platform Engineering / Delivery Team, with Digital Live Services operational visibility. | Dashboard |
| ECS task health and desired/running count | Identify tasks that are unhealthy, repeatedly restarting, or fewer than the desired number. | Alert when running or healthy task count remains below desired count beyond an agreed grace period; consider deployment and scaling events. | Platform Engineering / Delivery Team. | Dashboard |
| Container restarts and task exits | Identify crash loops, application process failures and unexpected task replacement. | Alert on repeated exits/restarts or abnormal exit codes; thresholds must account for deployment activity. | Delivery Team / Platform Engineering. | Dashboard |
| ECS ephemeral storage / disk | Identify storage exhaustion where the workload uses local or ephemeral storage. | Monitor actual storage utilisation and available capacity. The previous \>90% over 5 minutes threshold is a starting point only where applicable. | Platform Engineering / Delivery Team. | Dashboard |
| Load balancer target health | Identify unhealthy or unavailable targets behind an Application Load Balancer. | Alert on unhealthy target count and sustained loss of healthy capacity; include target group and service context. | Platform Engineering / Delivery Team. | Dashboard |
| Load balancer request errors | Identify elevated client and server error rates at the entry point. | Monitor 4xx and 5xx rates and trends separately. Set service-specific thresholds; distinguish expected client errors from service-side failures. | Digital Live Services / Delivery Team. | Dashboard |
| AWS / cloud platform events | Identify provider notifications, service events or infrastructure changes that may affect the service. | Monitor relevant AWS Health and platform events for the service's region and dependencies; route by event type and impact. | Platform Engineering / Cloud or platform service owner. | Dashboard |
| Instance / platform status checks | Identify underlying compute or platform health issues where the architecture uses instances that expose status checks. | Alert on failed status checks or equivalent platform health signals. Not applicable to every hosting model. | Platform Engineering. | Dashboard |
| Network and external connectivity | Detect loss or degradation of network paths required by the service. | Monitor only connections used by the service, including corporate VPN, HSCN/N3, PSN or Direct Connect where applicable. Define endpoint, latency/loss and escalation. | Network / Cloud Broker / Platform owner. | Dashboard |


# 5. Application Monitoring

Application monitoring must confirm that the service is available and functioning as expected from the perspective of users and dependent systems. Infrastructure health alone is not sufficient to demonstrate that an application is working.

|  |  |  |  |  |
| --- | --- | --- | --- | --- |
| **Monitor** | **Purpose** | **Trigger / guidance** | **Responsibility** | Method |
| Application availability | Confirm that the application or API responds successfully. | Monitor a representative endpoint or health check. The original five-minute outage window may be used as an initial guide, but must be adjusted to service criticality and expected recovery behaviour. | Digital Live Services. | Synthetic HTTP/API test |
| Synthetic user journeys | Exercise critical user journeys to detect broken functionality, authentication issues and integration failures. | Create checks for agreed business-critical journeys. Define frequency, locations, test data, authentication and failure notification. Avoid excessive duplicate checks. | Digital Live Services with Delivery Team input. | Browser test |
| Application error rates | Identify application failures and abnormal error trends. | Monitor server-side errors and meaningful application error events. Use rates and sustained windows where appropriate; avoid alerting on every expected client-side 4xx response. | Digital Live Services / Delivery Team. | Log monitor |
| HTTP status codes | Identify abnormal response codes returned by the application or API. | Monitor 5xx and selected 4xx classes separately. Define expected behaviour for authentication, validation, not-found and rate-limit responses. | Digital Live Services / Delivery Team. | Dashboard |
| Application performance and APM | Identify slow requests, failed traces, latency regressions and service bottlenecks. | Where APM is enabled, monitor service latency, error rate and throughput, and investigate trace-level breakdowns and dependency spans. Define service-specific SLOs where agreed. | Digital Live Services / Delivery Team. | Dashboard |
| Dependency connectivity | Detect loss or degradation of databases, queues, identity providers, external APIs and other critical dependencies. | Monitor dependency availability and meaningful failure rates. Where possible distinguish dependency failure from application-side connection or configuration issues. | Delivery Team with Digital Live Services visibility. | Dashboard |
| Application log delivery | Confirm that application logs continue to arrive and remain searchable in Datadog. | Use telemetry/agent health and log volume or heartbeat signals. A fixed two-hour absence threshold from the previous document should not be applied universally; agree expected event frequency and alert window per service. | Digital Live Services / Platform Engineering. | Dashboard |
| Business-critical processing | Confirm that key asynchronous or scheduled functions are completing. | Add service-specific monitors for queues, scheduled jobs, batch processing, file transfers, notifications and other critical workflows. Monitor completion and backlog, not only process availability. | Delivery Team / Digital Live Services. | Log monitor / Dashboard |
| Stakeholder / end-user reports | Capture issues reported by users or stakeholders that may not be detected by automated monitoring. | Follow the established service desk and incident routes. User reports should be correlated with Datadog telemetry where possible. | Digital Live Services. | Dshboard |
| Cloud platform events | Identify platform events that may affect application operation. | Include relevant provider notifications and correlate with application symptoms and incident timelines. | Platform Engineering / Digital Live Services. |  |


## 5.1 Synthetic monitoring

- Use availability checks for basic endpoint reachability and synthetic journeys for user-facing functionality; these checks serve different purposes.
- Prioritise journeys that represent critical user tasks. Do not create synthetic tests for every page or route without a clear operational reason.
- Use dedicated test accounts and data where authentication is required. Credentials and tokens must be stored and managed securely.
- Ensure synthetic failures provide enough context to identify the failing step, location and affected service.
- Review check frequency and execution volume to balance detection speed, coverage and cost.

## 5.2 Non-Production Monitoring

Datadog monitoring should be focused primarily on production environments, where it provides direct operational value by identifying issues that may affect live services and users.

By default, monitors should only be configured for production environments (env:pro). Monitoring of non-production environments (env:stg, env:tst and env:dev) is not routinely required.

Non-production monitors may be introduced by exception where there is a clear operational or technical justification, such as:

- Investigating persistent or recurring issues.
- Monitoring critical integrations or dependencies.
- Validating service availability or performance ahead of production releases.
- Supporting specific testing or deployment requirements.

Any non-production monitoring should be proportionate to the requirement, with consideration given to its ongoing maintenance, alerting impact and associated Datadog costs.

Any costs incurred through non-production monitors will be attributed to and paid for by the consuming service. Teams should consider the ongoing cost implications before requesting or implementing non-production monitoring.

This does not restrict the collection of non-production telemetry. Logs, metrics and traces may continue to be ingested from non-production environments in accordance with the relevant ingestion, retention and cost-management standards. The default restriction applies to the creation of monitors, not the collection of telemetry.

# 6. Log Ingestion Standards

This section establishes the baseline for application logs sent to Datadog. It complements the NHSBSA Digital Playbook – Logging, which defines application logging requirements and coding practices.

<https://nhsbsa.github.io/nhsbsa-digital-playbook/development/coding-logging/>

The Digital Playbook is the source baseline for application log content and structure. This section adds operational expectations for Datadog ingestion, processing, indexing, retention and volume management.

## 6.1 Log format and implementation

- Application logs must use UTF-8 encoding and structured JSON output to support consistent ingestion and parsing in Datadog.
- The NHSBSA Digital Playbook gives SLF4J/Logback as Java examples and Winston for Node.js. Use the currently approved library for the service's language and framework.
- Use an appropriate logging library. Do not write application log messages directly to standard output or error streams outside the configured logging framework.
- Use the logging library's parameterised message support rather than string concatenation, so values can be handled and sanitised consistently.
- Each log entry should represent an atomic event and contain enough context to understand what happened without relying on unrelated log lines.
- Exceptions should include the relevant stack trace and original cause. Avoid logging an exception and then rethrowing it in a way that creates duplicate entries.
- Known application errors should use stable error codes where practical, supported by a maintained error catalogue.

## 6.2 Log levels

|  |  |  |
| --- | --- | --- |
| **Level** | **Expected use** | **Monitoring expectation** |
| DEBUG | Development and diagnostic information. | Must not be enabled on production systems. Do not rely on DEBUG to diagnose production issues. |
| INFO | Normal application flow and significant business events, such as startup, authentication, downstream calls and notable business actions. | Not normally alertable. Do not include secrets or sensitive data. |
| WARN | Undesirable but non-critical events, such as failed authentication/authorisation, client errors or recoverable server errors. | Candidate for monitoring where repeated or sustained occurrences indicate a wider issue. |
| ERROR | Application errors requiring attention, such as unrecoverable server errors, failed output validation or failed application startup/shutdown. | Must be monitored. Alerting should be actionable and aligned to the service's operational impact. |


The NHSBSA Digital Playbook states that ERROR events should be monitored and may warrant an alert after a single event, while WARN events are candidates for alerting after multiple occurrences. Any production alert must still be assessed for operational usefulness and routed appropriately.

## 6.3 Required metadata and correlation

|  |  |
| --- | --- |
| **Metadata** | **Requirement** |
| Timestamp | ISO 8601 timestamp with timezone information and at least millisecond precision. |
| Log event identifier | Unique identifier for each log statement/event where supported. |
| Host / container | Unique host identifier; containerised workloads must identify the container or task sufficiently to support investigation. |
| Application / service | Consistent application or service name. |
| Category | Application-specific category, such as class or component name, where useful. |
| Process / thread | Process ID and thread ID where available and useful to diagnose the application. |
| Request ID | Unique request identifier to follow an individual request. |
| Correlation ID | Unique correlation identifier for activity spanning multiple applications or services. |
| Trace ID | Include or correlate with distributed trace identifiers where APM instrumentation is enabled. |
| Environment and version | Include the agreed environment and application release/version metadata, either in the event or through reliable ingestion enrichment. |


Client-held session IDs must not be logged. If session interaction needs to be correlated, use an approved secure hash rather than the original session identifier.

## 6.4 Data protection and security

- Logs must not contain Personally Identifiable Information (PII), passwords, secrets, access tokens, session identifiers or other sensitive data.
- Internal system-generated identifiers may be logged where permitted by the NHSBSA Digital Playbook and relevant data protection guidance. They must not be used as a reason to log personal data.
- Sanitise or redact sensitive values before they are written to logs. Do not rely solely on Datadog pipelines to remove sensitive data after ingestion.
- Security-relevant events must be logged in line with the Protective Monitoring Standard and Security Operations requirements.
- Log content and configuration must be reviewed before release to production.

## 6.5 Datadog ingestion and processing

- Production application logs must be forwarded to the approved NHSBSA Datadog organisation and associated with the correct service and environment.
- Datadog pipelines should be used to parse, remap and enrich logs consistently where required. Reuse agreed attribute names and conventions rather than creating service-specific alternatives.
- Pipeline changes must be tested against representative log samples to confirm parsing, attribute extraction and downstream search/monitoring behaviour.
- Changes to pipelines, indexes, exclusion filters and archives must be controlled and documented because they can affect visibility, retention and cost.
- Monitor the health of log forwarding and ingestion. A service must have an agreed method of detecting missing or unexpectedly reduced log delivery.

## 6.6 Log volume, indexing and cost management

Datadog log ingestion and indexing are separate stages. Exclusion filters can reduce the volume of logs retained in searchable indexes, but excluded logs may still be ingested and may remain available through other configured capabilities. Therefore, indexing exclusions alone should not be treated as a reduction in ingestion volume.

- Avoid repetitive, low-value log events, including routine successful health checks and polling, unless there is a defined operational or security requirement.
- Avoid duplicate logging of the same event, including exception log-and-throw patterns.
- Review high-volume services and log sources to identify unexpected increases, repeated messages and unnecessary verbosity.
- Use exclusion filters, sampling, routing or archival approaches only after confirming the impact on operational investigation, security monitoring and audit requirements.
- Do not exclude critical errors or security events without agreement from the relevant service and security owners.
- Where a high-volume event is operationally useful as a trend rather than as an individual log, consider an appropriate log-based metric while retaining the source data according to agreed requirements.

## 6.7 Retention and access

- Log retention must be agreed according to operational, security, audit and business requirements, and the capabilities and contractual limits of the Datadog service.
- Production and non-production retention requirements should be considered separately. Do not assume that every environment requires the same searchable retention period.
- Where longer-term retention is required, assess an approved archive solution rather than retaining all events in searchable indexes by default.
- Access to production logs must be restricted to authorised users and managed in line with NHSBSA access control requirements.
- Retention, indexing and archive configuration must be reviewed when service requirements, contractual arrangements or data protection requirements change.

## 6.8 Log review before release

A review of application log events must be undertaken before each minor release, in line with the NHSBSA Digital Playbook. The review should confirm:

- Application flow can be understood from the available logs.
- Application errors include sufficient context to support investigation.
- Client errors are logged with useful context.
- Security events required by the Protective Monitoring Standard are captured.
- Required metadata and correlation identifiers are present.
- No PII, secrets, credentials or client-held session identifiers are exposed.
- Logs are successfully ingested, parsed and searchable in Datadog.
- Changes have not caused unexpected increases in log volume or removed required monitoring coverage.

## **6.9 Application Performance Monitoring (APM) and Distributed Tracing**

Application Performance Monitoring (APM) and distributed tracing are recommended for services where greater visibility of application performance and request flows is required.

APM provides insight into application performance, including response times, errors, resource usage and service dependencies. Distributed tracing allows individual requests to be followed across multiple services and components, helping identify where delays or failures occur.

Where supported, services should use Datadog APM and tracing to:

- Monitor application response times, throughput and error rates.
- Identify performance bottlenecks and slow-running operations.
- Trace requests across services and external dependencies.
- Correlate traces with application logs to provide additional diagnostic context.
- Identify recurring errors and performance issues before they affect users.

**Implementation requirements:**

- Use supported Datadog tracing libraries and instrumentation for the relevant application technology.
- Ensure consistent service, environment and version tags across logs and traces.
- Include trace and span identifiers in application logs where supported to enable correlation.
- Avoid capturing sensitive information, credentials or personally identifiable information in traces and associated metadata.
- Review sampling and retention settings to balance diagnostic requirements, data volumes and cost.

APM and distributed tracing should complement existing logging and infrastructure monitoring, providing a more complete view of service health and supporting faster investigation and resolution of incidents.

# 7. Security Monitoring

Security monitoring must be designed and operated in accordance with the NHSBSA Protective Monitoring Standard and Security Operations requirements. Datadog may provide visibility or alerting for relevant events, but this document does not replace security policy or define the full security event catalogue.

|  |  |  |  |  |
| --- | --- | --- | --- | --- |
| **Event type** | **Purpose** | **Trigger / guidance** | **Monitoring responsibility** | **Setup responsibility** |
| Cloud console authentication | Identify suspicious or potentially malicious access attempts against cloud management consoles. | Monitor failed authentication patterns and suspicious login activity in accordance with Security Operations detection rules. The previous fixed trigger of three consecutive failures must be validated against the current security standard. | Security Operations. | Security Operations / Platform Engineering. |
| Security group and network policy changes | Identify changes to security controls, particularly changes outside approved Infrastructure as Code (IaC) processes. | Monitor changes to security groups and equivalent network controls; correlate with approved change records and deployment activity. | Security Operations / Platform Engineering. | Platform Engineering / Security Operations. |
| Cloud platform security events | Identify provider security notifications or events affecting the cloud environment. | Monitor relevant cloud security and health notifications and route to Security Operations or the platform owner according to event type. | Security Operations / Cloud or Platform owner. | Platform Engineering / Security Operations. |
| Host intrusion / endpoint protection | Identify suspicious activity, malware or unauthorised access on supported hosts and workloads. | Use the current approved endpoint/security tooling and alert definitions. The legacy OSSEC level 9 threshold must be reviewed and replaced if OSSEC is no longer the supported control. | Security Operations. | Security Operations / Platform Engineering. |
| Antivirus / malware alerts | Identify malware detections or suspected infection on supported infrastructure. | Forward and escalate alerts from the current approved endpoint protection product. | Security Operations. | Security Operations / Platform Engineering. |
| Vulnerability scanning | Identify vulnerabilities in the cloud platform, operating systems, dependencies and applications. | Use the approved vulnerability scanning service and agreed severity, remediation and escalation process. Tenable.io is named in the previous document; confirm the current product and ownership. | Security Operations / vulnerability management owner. | Security Operations / Platform Engineering / Delivery Team. |
| Sensitive information in logs | Prevent personal or sensitive information from being exposed through application logs. | Detect and investigate suspected PII or secret leakage in accordance with data protection and security incident processes. Prevent exposure at source; do not rely only on retrospective detection. | Security Operations / Information Governance / service owner, as applicable. | Delivery Team; monitoring support from relevant platform owners. |

# 8. Review and Maintenance

- Review service monitoring at least annually and whenever there is a significant change to architecture, hosting, application behaviour, dependencies or operational ownership.
- Review monitors after incidents to confirm whether they detected the issue, whether the alert was actionable and whether additional coverage is required.
- Review alert volumes and false positives to identify noisy, duplicated or ineffective monitors.
- Review log ingestion, indexing, retention and volume trends to identify missing telemetry, unexpected increases and optimisation opportunities.
- Keep monitor ownership, notification routes, runbooks and service documentation current.
- Retire obsolete monitors and log processing rules through the agreed change process, ensuring that removal does not create an unmonitored service or security risk.

# References

- **NHSBSA Digital Playbook – Logging – **https://nhsbsa.github.io/nhsbsa-digital-playbook/development/coding-logging/
- **Datadog – Log Configuration – **https://docs.datadoghq.com/logs/log\_configuration/
- **Datadog – Logging Without Limits guide – **https://docs.datadoghq.com/logs/guide/getting-started-lwl/
- **Datadog – Monitor Best Practices – **https://docs.datadoghq.com/monitors/guide/monitor\_best\_practices/
- **Datadog – Monitor Notifications – **https://docs.datadoghq.com/monitors/notify/
- **OWASP Logging Cheat Sheet – **https://cheatsheetseries.owasp.org/cheatsheets/Logging\_Cheat\_Sheet.html
- NCSC – Introduction to logging for security purposes – https://www.ncsc.gov.uk/guidance/introduction-logging-security-purposes
