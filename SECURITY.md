# Security Policy

## Project status
Digital Funter is an evolving MVP. Its safeguards and security processes are not yet equivalent to a production-grade service.

## Reporting a vulnerability
Please do not publish exploitable vulnerabilities in public Issues, Pull Requests, or discussions.

Use GitHub's private vulnerability reporting feature for this repository if it is enabled. Otherwise, contact the repository owner through the contact route on the GitHub profile. Please include a concise summary, impact, safe reproduction details, and a suggested mitigation when available.

Do not include real credentials, access tokens, personal data, or confidential information in a report.

## Response
Maintainers will make a reasonable effort to acknowledge, investigate, and coordinate remediation and disclosure. Response times are not guaranteed for this volunteer-led project.

## Security principles
- Keep secrets out of source control; use environment variables and hosting secret managers.
- Minimize personal data collection and retention.
- Treat user input, retrieved pages, and provider responses as untrusted.
- Apply least privilege and validate inputs.
- Add tests for security-sensitive behavior where practical.
