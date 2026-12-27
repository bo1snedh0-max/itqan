# Security and privacy

The static app is local-first: no account, telemetry or automatic external upload. Questions and imports are treated as data; do not use private notes or secrets in community banks. Browser storage is not encrypted by this application.

The optional AI adapter is disabled by default and only enabled on the loopback Node development server with explicit configuration. It sends a student's note and topic ID/title list only after the student requests analysis. The API key stays in environment variables; never place credentials in public files. The remote provider may retain submitted text; review its policies before use. Treat generated suggestions as untrusted; the server allows only IDs from the supplied list and the student can override them.

Do not expose the development server or model proxy to public networks. The proxy has a bounded request, timeout, concurrency limit and origin/loopback restrictions, but it is not an authenticated multi-user production service. Static hosting does not include this proxy.

Please report security issues privately through GitHub's security reporting where enabled rather than exposing personal data. Do not use real student information when reporting bugs.
