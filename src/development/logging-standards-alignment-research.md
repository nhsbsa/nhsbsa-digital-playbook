---
layout: article
title: "Logging standards alignment research"
tags: [dev]
---

# Logging standards alignment research

**Date:** 30 December 2026

## Purpose and scope

This document compares the Developers' [Logging standard](./coding-logging.md) with section 6, “Log Ingestion Standards”, and the related APM and security monitoring material in the [NHSBSA Live Service Datadog Standards](./NHSBSA%20Live%20Service%20Datadog%20Standards.md). It records suggested changes to the Developers' standard; it does not make those changes.

The Datadog document is marked **Draft for review**, version 1.0 proposed. Its approval, operational ownership, retention arrangements and some tagging and alerting decisions remain unresolved. Recommendations below distinguish clear alignment opportunities from requirements that should only be adopted once the draft's open decisions are confirmed.

## Summary

The documents broadly agree on the core practices: structured UTF-8 JSON logs, logging-library use, parameterised messages, contextual atomic events, stack traces and original exception causes, no production DEBUG logging, protection of personal and sensitive data, correlation, and log review before minor releases.

The main gap is that the Developers' standard predates the Datadog draft's operational model. It describes delimited values and custom parsing, but does not define a structured field schema, service/environment/version identity, Datadog ingestion validation, trace correlation, or the boundary between writing logs and operating their ingestion, indexing, retention and alerts. The most important change is to update the log-content and metadata guidance to support structured fields, then add concise operational hand-offs without duplicating Datadog platform policy.

## Detailed recommended changes

| Priority | Existing area | Recommended change |
| --- | --- | --- |
| High | Document purpose and scope | State how the Developers' standard relates to the Datadog standard and which document governs each concern. |
| High | Content and examples | Replace the requirement for delimited values and a custom parsing script with structured JSON fields and tested parsing. |
| High | Metadata | Align required fields with Datadog service/environment identity, version, request/correlation IDs and optional trace IDs. |
| High | Data protection | Make the rules for personal data, internal IDs, session identifiers, secrets and redaction consistent and unambiguous. |
| Medium | Logging levels | Clarify the difference between monitoring a log level and paging on each individual event. |
| Medium | Log review | Extend the existing release review to verify field parsing, correlation, sensitive-data handling and delivery. |
| Medium | Operational hand-off | Add concise application-team responsibilities for delivery health, volume and approved Datadog processing; refer out for platform-owned controls. |
| Medium | APM and tracing | Explain how logs correlate with traces when instrumentation is enabled, without making APM universal. |

### 1. Clarify the two standards' scope

The Datadog draft explicitly describes itself as complementing the Digital Playbook: the Playbook covers application log content and coding practices, while the Datadog standard adds ingestion, processing, indexing, retention and volume management. Add a short scope statement near the beginning of the Developers' standard to make that division explicit:

- The Developers' standard governs what an application emits, how it structures and protects log events, and how developers review logging changes.
- The approved live-service monitoring standard governs Datadog configuration and operational controls such as pipelines, indexes, retention, access, monitors and cost management.
- Application teams must coordinate changes to emitted fields or logging volume with the owners of the relevant ingestion and monitoring configuration.

This avoids copying detailed platform controls into a coding standard and makes clear that a well-formed application log is not, by itself, proof that the event is ingested or monitored.

### 2. Replace delimiter-based parsing guidance with structured fields

The Developers' standard already says logs should be UTF-8 JSON, but its “Content” guidance also requires each data item to have a textual prefix and delimiters such as `User: [value]`, and asks teams to validate a custom parsing script. That is a mismatch with the Datadog draft's structured JSON and pipeline model.

Recommended edits:

- Require a readable event message plus meaningful, consistently named structured attributes for values used in search, filtering, correlation or monitoring.
- Remove the general requirement to wrap values in brackets or other delimiters. Do not require a custom script merely to extract values from a log line.
- Replace the script requirement with validation that representative JSON events are parsed into the expected attributes and are searchable and usable by any dependent monitors or metrics.
- Keep the existing requirement for atomic events with enough context to understand them; describe context as message text and/or structured attributes rather than relying on a single formatted string.
- Retain parameterised logging calls and the prohibition on direct writes to standard output/error outside the configured logging framework.

For example, show a JSON event with a human-readable `message` and named fields such as `service`, `env`, `request_id` and `trace_id`, rather than relying on `User: [value]` embedded in free text. Any example must use approved field names and avoid real personal or secret data.

### 3. Reconcile and expand the metadata requirements

The existing metadata list is a useful foundation, but it does not include all the fields in the Datadog draft and treats some fields as unconditional even where the draft says they may not be available or useful. Replace or extend it with a table that states the field, purpose and whether it must be emitted by the application or may be added through reliable ingestion enrichment.

Recommended coverage:

- **Timestamp:** retain ISO 8601, timezone and millisecond precision.
- **Event identifier:** retain a unique log-event identifier where supported; clarify that it identifies an event, not a request or trace.
- **Service and environment:** identify the technical application/service and originating environment consistently. Permit reliable Datadog enrichment where application output does not supply them.
- **Version:** include application release/version metadata in the event or reliable enrichment.
- **Host/container:** retain a unique host identity and ensure containerised workloads identify the container/task sufficiently for investigation.
- **Request and correlation IDs:** retain the existing requirements and define their use for single-request and cross-service activity.
- **Trace ID (and span ID where supported):** include or correlate these when APM instrumentation is enabled; do not imply tracing is mandatory for every service.
- **Category, process ID and thread ID:** retain where available and useful, without requiring fields that the runtime cannot meaningfully provide.

The Datadog draft proposes the tags `service`, `service_line`, `business_service`, `department`, `directorate_group`, `directorate`, and `env`; it gives `pro`, `stg`, `tst` and `dev` as environment values. Its appendix also says the mandatory tags and values need confirmation, and the tag table describes examples as illustrative. Therefore, do not hard-code these as final Playbook requirements until the standard's owner confirms the approved keys, values, ownership and whether each belongs in the log event or can be added centrally. Once agreed, refer to one canonical tagging convention and apply it consistently to logs and traces.

### 4. Make data-protection rules consistent and operational

The existing standard says PII must not be recorded, but its wording permits “Personally Identifiable Information except for internal system IDs” and says session IDs may be hashed. The Datadog draft is more explicit that logs must not contain PII, passwords, secrets, access tokens, session identifiers or other sensitive data; internal system-generated identifiers are permitted only where the Playbook and relevant guidance allow them. It also says sensitive values should be redacted before they are written, rather than relying only on Datadog pipelines.

Recommended edits:

- State plainly that personal data, credentials, secrets, access tokens and original client-held session identifiers must not be logged.
- Describe permitted internal system-generated IDs as a narrow exception, subject to the personal-data guidance and the purpose/need for the field; make clear that an ID must not be used to infer permission to log personal data.
- Retain hashed session correlation only where an approved secure hashing approach and use case exist. A hash is still a correlator and should not be treated as permission to log the original value.
- Require prevention or redaction at the application/source before emission. State that downstream pipeline scrubbing is supplementary, not a substitute.
- Apply the same restrictions to structured attributes, exception text, trace/span metadata and other telemetry produced alongside logs.

### 5. Distinguish log-level monitoring from alerting

The existing standard says all ERROR events should be monitored and alerts may be raised after a single event; WARN events are candidates for alerts after multiple occurrences. The Datadog draft retains ERROR monitoring and WARN as a candidate for repeated/sustained monitoring, but also requires operationally useful, actionable alerting and says monitor priority does not determine incident severity.

Keep the underlying level meanings, and refine the monitoring text to say:

- ERROR events must be observable/monitored, but a notification for every individual ERROR is appropriate only where that event is actionable and the service's agreed alerting policy warrants it.
- WARN events may be monitored using a repeated-event threshold or sustained pattern; do not alert on isolated expected events by default.
- Alert rules need a clear owner, response action and route. Log severity alone is not an instruction to page or a measure of incident priority.
- Expected client errors, such as routine validation or not-found responses, should not create noisy alerts; define which classes are relevant for each service.

The Datadog draft also says to monitor meaningful server-side errors and distinguish expected client errors. Reflect this distinction without weakening the requirement to log client errors with useful context.

### 6. Extend the existing log review checklist

The Developers' standard already requires a log review before each minor release and checks application flow, error context and security events. Retain that cadence and add the checks present in the Datadog draft:

- Required metadata, environment/version identity and request/correlation fields are present.
- Trace IDs correlate with logs where APM is enabled.
- No PII, credentials, secrets or client-held session identifiers appear in messages, attributes, exception text or related telemetry.
- Representative events are valid JSON, parsed into the expected attributes, searchable in Datadog and usable by dependent monitors/metrics.
- Log delivery is working, and changes have not caused an unexplained volume increase or removed required coverage.
- Logging/configuration changes are reviewed before production release, as required by the Datadog draft.

Clarify the relationship between “before each minor release” and “before release to production” in the Datadog draft: the coding standard can retain its existing minimum cadence while requiring an additional targeted review when a release changes log content, fields, logging configuration or ingestion behaviour.

### 7. Add a concise operational hand-off for delivery, volume and processing

The Datadog draft requires production logs to reach the approved Datadog organisation with correct service/environment identity, pipeline changes to be tested, and missing or reduced delivery to be detectable. It also addresses duplicate/noisy events, ingestion versus indexing, exclusions, retention, access and cost.

Add a short developer-facing subsection that requires teams to:

- Confirm that application logs reach the approved destination and that required fields survive parsing/enrichment.
- Agree a suitable signal for missing or unexpectedly reduced log delivery with the service/platform owners; do not assume every service emits logs at a fixed frequency.
- Avoid repetitive low-value events and duplicate exception logging, consistent with the existing no-log-and-throw guidance.
- Coordinate field, format or volume changes with the owners of Datadog pipelines, monitors and cost controls.
- Check that any proposed filtering or sampling does not remove error, security, audit or investigation evidence.

Refer to the approved Datadog standard for exact ingestion, indexing, archive, retention, access and cost rules. Do not invent retention periods or make the Developers' standard the owner of Datadog configuration. The Datadog draft says non-production telemetry may still be ingested even though non-production monitors are not routinely required; make this distinction explicit if the logging standard discusses environment-specific collection or alerting.

### 8. Add conditional APM and trace-correlation guidance

The Datadog draft recommends APM and distributed tracing where they provide useful visibility, and asks services using them to correlate logs and traces with consistent service, environment and version tags. The Developers' standard already requires request and cross-service correlation IDs but does not mention trace IDs.

Add a brief statement that services with APM instrumentation should include or reliably correlate trace identifiers in log events where supported, use consistent service/environment/version identity, and avoid sensitive data in traces and metadata. State that tracing complements logging and is not a universal prerequisite. Keep sampling and trace retention policy in the Datadog/observability standard.

### 9. Keep logging-library guidance current without over-prescribing

The Developers' standard names SLF4J/Logback/Lombok for Java and Winston for Node.js. The Datadog draft describes these as examples and directs teams to use the currently approved library for their language and framework. Update the wording to preserve the examples while making clear they are not an exhaustive or permanent approved-library list. Any replacement or addition should follow the NHSBSA's current technology approval process.

## Decisions to confirm before adopting requirements

1. Approve the Datadog draft and confirm its document owner, operational responsibilities and relationship to the Developers' standard.
2. Confirm the final mandatory tag keys, allowed values, and whether `service`, `env` and organisational tags are supplied by applications or Datadog enrichment.
3. Confirm whether ERROR monitoring means searchable/observable telemetry, alert evaluation, or a notification on every event; document service-specific alert routing and thresholds.
4. Confirm production and non-production log collection expectations separately from the default restriction on non-production monitors.
5. Confirm the approved approach for session hashing and internal identifier use against data-protection guidance.
6. Confirm the adopted Datadog retention, archive, access, sampling and ingestion/cost arrangements before adding operational detail or fixed values to the Developers' standard.

## Suggested implementation order

1. Resolve the decisions above, especially tagging, data handling and alert semantics.
2. Update the Developers' standard's scope, structured-content examples and metadata table.
3. Align its data-protection and logging-level language.
4. Extend its release-review checklist and add the application-team operational hand-off.
5. Add conditional trace-correlation guidance and review the logging-library examples.
6. Validate the revised examples against representative logs and the approved Datadog parsing/monitoring configuration.
