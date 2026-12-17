\# Security Documentation



\## 1. Security Overview



This API uses multiple security controls to protect user accounts, API endpoints, and uploaded files.



Implemented protections include:



\- Zod schema validation for incoming request bodies.

\- Helmet for HTTP security headers.

\- CORS allow-list for trusted frontend origins.

\- Authentication rate limiting to reduce brute-force attempts.

\- API-wide rate limiting.

\- Origin verification for refresh and logout requests.

\- Strict object schemas to reject unexpected fields and mass assignment.

\- File upload validation and storage restrictions.



\## 2. OWASP Top 10 (2021)



| OWASP Risk | Application Protection |

|---|---|

| A01: Broken Access Control | Authentication middleware and role-based authorization restrict protected operations. |

| A02: Cryptographic Failures | Password hashing and signed access tokens protect sensitive authentication data. |

| A03: Injection | Zod validates request data; database operations should use safe parameterized queries. |

| A04: Insecure Design | Validation, authentication, rate limiting, and upload restrictions provide security controls. |

| A05: Security Misconfiguration | Helmet security headers and configured CORS origins reduce exposure. |

| A06: Vulnerable and Outdated Components | Dependencies are checked with `npm audit`. |

| A07: Identification and Authentication Failures | Password validation, token handling, and authentication rate limiting protect accounts. |

| A08: Software and Data Integrity Failures | Input schemas reject unexpected properties and unsupported values. |

| A09: Security Logging and Monitoring Failures | Request logging and request IDs help trace API activity. |

| A10: Server-Side Request Forgery (SSRF) | External URL inputs should be restricted and validated before server-side requests. |



\## 3. Security Testing Results



The following checks were performed:



| Test | Expected Result | Actual Result |

|---|---|---|

| Helmet response headers | Security headers present | Passed |

| NoSQL injection input | HTTP 400 | Passed |

| XSS name input | HTTP 400 | Passed |

| Mass assignment attempt | HTTP 400 | Passed |

| Foreign Origin on refresh | HTTP 403 | Passed |

| Allowed CORS origin | Allow headers present | Passed |

| Untrusted CORS origin | No allow-origin header | Passed |

| Repeated failed login attempts | HTTP 429 | Passed |



Automated test results:



\- Vitest: 127 tests passed.

\- `npm audit`: 0 vulnerabilities reported.



\## 4. Remaining Weakness and Mitigation



\*\*Weakness:\*\* The current rate limiter uses application-level memory storage. If the API runs across multiple server instances, each instance may maintain a separate rate-limit counter.



\*\*Mitigation:\*\* Use a shared rate-limit store, such as Redis, so all application instances share the same counters. Monitor failed login attempts and review security logs regularly.



\## 5. Short Answers



\*\*Q1. Why is input validation important?\*\*



Input validation ensures that incoming data follows the expected format and rules. Zod rejects invalid values and unexpected properties, reducing injection and mass assignment risks.



\*\*Q2. What is the purpose of Helmet?\*\*



Helmet adds HTTP security headers that help protect browsers against common web vulnerabilities, including clickjacking and certain content injection risks.



\*\*Q3. Why is CORS configured?\*\*



CORS controls which browser-based origins are allowed to access the API. This application uses an explicit allow-list rather than allowing every origin.



\*\*Q4. How does rate limiting help prevent brute-force attacks?\*\*



Rate limiting restricts repeated requests within a time window. The authentication limiter returns HTTP 429 after too many failed login attempts.



\*\*Q5. What is the purpose of Zod schemas?\*\*



Zod schemas validate request bodies, enforce data types and constraints, and reject unknown properties to help prevent mass assignment.



\*\*Q6. Why should secrets not be committed to Git?\*\*



Secrets such as JWT keys, OAuth credentials, and database passwords could be exposed to unauthorized users. They should be stored in environment variables and excluded from version control.



\## 6. Conclusion



The application implements multiple security layers covering input validation, authentication, authorization, HTTP headers, CORS, rate limiting, and file uploads. Automated tests and manual HTTP checks were used to verify the implemented protections.

