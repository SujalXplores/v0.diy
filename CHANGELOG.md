# Changelog

This log tracks notable changes for contributors and self-hosters. See the [release process](CONTRIBUTING.md#releases).

## Unreleased

### Added

- Automated checks for chat requests, stream handling, model selection, timestamps and authentication UI. Run `pnpm test` locally or download coverage from CI.
- Chromium checks for sign-in and registration navigation. Contributors running these locally need `pnpm exec playwright install chromium` once.

No application configuration changes or database migrations are required for these checks.