---
layout: article
title: "Docker"
tags: tech
order: 30
status: draft
---
Docker is our primary runtime model for application code in the cloud. This document provides guidance on how we expect Docker to be used.

These recommendations start with Docker's [building best practices][docker-best-practices] and apply them to our services. The aim is to produce images that are small, secure, reproducible and easy to operate.

## Build small production images

The production image should contain only what is needed to run the application. Smaller images download faster, reduce the attack surface and make it easier to understand what is deployed.

* Use a trusted, minimal base image. Prefer a Docker Official Image or a verified publisher where one meets the application's needs.
* Use multi-stage builds so compilers, package managers, tests and other build-only tools do not reach the production image.
* Do not install packages that are not required at runtime.
* Add a `.dockerignore` file to keep source control metadata, local dependencies, test output and secrets out of the build context.

## Make Dockerfiles predictable

Docker builds are easier to review and troubleshoot when the Dockerfile makes its inputs and steps explicit. Keep build instructions clear, repeatable and ordered to make effective use of the build cache.

* Pin base images and important dependencies to an explicit version. Pin to a digest where supply-chain integrity requires an exact image.
* Put infrequently changing instructions, such as installing system dependencies, before frequently changing application code.
* Combine `apt-get update` and `apt-get install` in the same `RUN` instruction, use `--no-install-recommends`, and remove package lists afterwards.
* Use `COPY` for local files unless the additional behaviour of `ADD` is specifically needed.
* Use an absolute `WORKDIR` and exec-form `CMD` or `ENTRYPOINT`, for example `CMD ["node", "server.js"]`.

## Run securely

An image is part of the service's security boundary. Defaults that limit privilege and prevent accidental disclosure should be built into the image rather than left to each deployment.

* Run the application as a dedicated non-root user whenever the application supports it.
* Never put passwords, tokens, private keys or other secrets in a Dockerfile, image layer, build argument or environment variable committed to source control. Supply secrets at runtime using the platform's secret-management facilities.
* Keep base images and dependencies patched, and remove vulnerable or unused components promptly.
* Expose only the port the application actually listens on. `EXPOSE` documents a port; it does not make it externally accessible.

## Keep containers focused and ephemeral

Containers should be replaceable units of deployment. Persistent state belongs in managed storage, and separate responsibilities should be independently deployable where practical.

* Run one main application concern per container and make it the foreground process.
* Write logs to standard output and standard error so the hosting platform can collect them.
* Treat the container filesystem as temporary. Store persistent data in an appropriate external service or mounted volume.
* Make configuration environment-specific and inject it at runtime rather than rebuilding the image for each environment.

## Test and scan in CI

Building an image successfully does not show that it is safe or suitable to deploy. CI should test the image in the same form that will be released and provide an audit trail for changes.

* Build and test images for every relevant pull request and release.
* Run application tests, image checks and vulnerability scans before publishing an image.
* Tag published images with an immutable version, such as a release number or commit identifier. Do not use `latest` as a deployment reference.
* Rebuild regularly so base-image and dependency security updates are picked up, and review updates through pull requests.

The [Docker build checks][docker-build-checks] can help identify common Dockerfile problems during development and CI.

[docker-best-practices]: https://docs.docker.com/build/building/best-practices/
[docker-build-checks]: https://docs.docker.com/build/checks/


