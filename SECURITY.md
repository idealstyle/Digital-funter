# Security Policy

## Project Status

IDEAL SOURCE is in its early foundation stage. Security processes and supported release versions may evolve.

## Reporting a Vulnerability

Please do not report exploitable vulnerabilities in public Issues, Pull Requests, or discussions.

Use GitHub's private vulnerability reporting feature for this repository if it is enabled. If it is unavailable, contact the repository owner through the contact details on the GitHub profile and include:

- A concise description of the issue
- Potential impact
- Reproduction steps or a proof of concept that does not expose real user data
- Any suggested mitigation

Do not include passwords, access tokens, personal data, or other secrets in a report.

## Response

The maintainers will make a reasonable effort to acknowledge reports, investigate, and coordinate a fix and disclosure. As this is a volunteer/open-source project in its early stage, response times are not guaranteed.

## Security Principles

- Never commit secrets; use environment variables and local ignored files.
- Minimize personal data collection and retention.
- Treat user inputs, retrieved pages, and external tools as untrusted.
- Apply least-privilege access and validate permissions.
- Add tests for security-sensitive behavior when feasible.
