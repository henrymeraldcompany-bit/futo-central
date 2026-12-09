# Data governance and verification

## Purpose
FUTO Central is an independent guide to public university information. FUTO and JAMB remain the authoritative decision-makers.

## Source hierarchy
1. Current official FUTO notice or policy for the relevant academic session.
2. Current FUTO institutional pages and official university service portals.
3. JAMB brochure and JAMB eFacility/CAPS for JAMB-controlled requirements and records.
4. Official FUTO resources/services subdomains.
5. Secondary sources only for provisional context, never as sole support for admissions, fees, safety or policy claims.

## Metadata required for production records
Every record should carry a stable ID, title, content, unit/programme relationship, source URL/type, publication/effective date, last-checked date, academic session where applicable, verification status, reviewer and review notes.

## High-risk data rules
### Admissions
Do not publish a score threshold, subject combination, O'Level matrix or Direct Entry qualification as current unless verified against the current FUTO notice and current JAMB brochure. Keep historical values in an explicitly historical dataset. Never guarantee admission.

### Money and payments
Do not hard-code fees as permanent values. Display the official invoice path and source notice. Never collect or route funds through FUTO Central.

### Personal data
Do not collect matriculation numbers, JAMB registration numbers, passwords, OTPs, health data, identity documents or private academic records in the public frontend. Link staff data to official profiles.

### Campus maps and routing
A general campus point is not a building coordinate. Building locations, routes, accessible entrances and safety-relevant facilities require field verification and documented methods.

### Welfare and emergency services
Only publish contacts explicitly confirmed by FUTO or a relevant public authority. Do not infer phone numbers or publish unverified advice.

## Conflicts and classification differences
FUTO's public Schools and Departments directory, University Admission Office groupings and Staff Portal summary are separate views. Preserve each source classification until confirmed by FUTO.

## Review workflow
1. Identify target fact and academic session.
2. Locate latest official source and record publication/effective date.
3. Compare with older sources.
4. Mark expired, conflicting or unsupported data rather than silently replacing it.
5. Update structured data and source register.
6. Run link/content review and responsive checks.
7. Publish with a dated change note.

## Security and privacy
This release is static and intentionally has no account system. A future CMS needs server-side authorization, least privilege, audit logs, input validation, rate limits, backups and a review/publish workflow. No privileged keys belong in browser JavaScript.
