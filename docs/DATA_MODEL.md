# Proposed data model

This is a design proposal. It is not a connected database and no production database has been provisioned by this static release.

## Entities
- **Source:** id, title, source_type, canonical_url, publisher, published_at, last_checked_at, reliability_level, notes.
- **AcademicUnit:** id, name, unit_type, source_classification, parent_unit_id, official_url, active_session, verification_status.
- **Programme:** id, name, award, academic_unit_id, admission_route, active_session, jamb_subjects, olevel_subjects, direct_entry_qualifications, source_ids, effective dates, verification_status.
- **AdmissionRule:** id, session, programme_id, route, minimum_score, aggregate_method, required_documents, effective dates, source_ids, status.
- **CalendarEvent:** id, session, title, event_type, start_at, end_at, source_id, status.
- **CampusPlace:** id, name, place_type, latitude, longitude, coordinate_accuracy, verification_method, verified_at, accessibility_notes, source_ids, status.
- **StaffProfile:** id, display_name, role, unit_id, official_profile_url, verified_at, visibility_status.
- **NewsItem:** id, title, summary, published_at, canonical_url, source_id, category.
- **StudentGuide:** id, title, route, steps, target_audience, academic_session, source_ids, reviewed_at.
- **ContentReview:** id, entity_type, entity_id, reviewer_id, decision, review_note, reviewed_at.

## Constraints
- Session-sensitive facts must include an academic session.
- Expired requirements must not show as current.
- A programme is not verified until a current official source supports its complete entry matrix.
- Campus places require accuracy method and verification timestamp.
- Public output must not expose private staff or student data.
- Editors should not publish their own high-impact changes without a second review.
