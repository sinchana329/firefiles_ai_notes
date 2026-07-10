"""Seed the database with realistic meeting data."""

from datetime import date, datetime, timedelta, timezone

from sqlalchemy import delete, func, select

from app.database.session import SessionLocal
from app.models import (
    ActionItem,
    Chapter,
    Meeting,
    MeetingParticipant,
    Participant,
    Summary,
    TranscriptSegment,
)

PARTICIPANTS = [
    {"name": "Sarah Chen", "email": "sarah.chen@acme.io"},
    {"name": "Marcus Johnson", "email": "marcus.j@acme.io"},
    {"name": "Priya Patel", "email": "priya.patel@acme.io"},
    {"name": "David Kim", "email": "david.kim@acme.io"},
    {"name": "Emily Rodriguez", "email": "emily.r@acme.io"},
    {"name": "James Wilson", "email": "james.w@acme.io"},
    {"name": "Aisha Khan", "email": "aisha.khan@acme.io"},
    {"name": "Tom Bradley", "email": "tom.b@acme.io"},
]

MEETINGS = [
    {
        "title": "Q2 Product Roadmap Review",
        "description": "Quarterly planning session for product priorities and launch timelines.",
        "days_ago": 2,
        "duration_minutes": 55,
        "participant_emails": [
            "sarah.chen@acme.io",
            "marcus.j@acme.io",
            "priya.patel@acme.io",
            "david.kim@acme.io",
        ],
        "chapters": [
            ("Opening & Goals", "Team aligned on Q2 objectives and success metrics.", 0, 480),
            ("Feature Prioritization", "Ranked backlog items by impact and effort.", 480, 1680),
            ("Launch Timeline", "Agreed on phased rollout for analytics dashboard.", 1680, 2700),
            ("Risks & Dependencies", "Identified engineering capacity constraints.", 2700, 3300),
        ],
        "summary": {
            "overview": "The team reviewed Q2 priorities and agreed to ship the analytics dashboard in two phases. Engineering capacity was flagged as the primary constraint.",
            "key_points": "1. Analytics dashboard Phase 1 ships mid-April\n2. Mobile app refresh deferred to Q3\n3. Customer feedback loop added to sprint rituals\n4. Cross-team design review scheduled weekly",
        },
        "action_items": [
            ("Finalize analytics dashboard spec", "Priya Patel", 7, False),
            ("Share capacity forecast with leadership", "Marcus Johnson", 5, True),
            ("Schedule weekly design review", "Sarah Chen", 3, True),
        ],
        "transcript": [
            ("Sarah Chen", "Good morning everyone. Let's kick off our Q2 roadmap review."),
            ("Marcus Johnson", "Thanks Sarah. I've prepared the capacity forecast for engineering."),
            ("Priya Patel", "Before we dive in, can we confirm our top three goals for the quarter?"),
            ("David Kim", "From sales feedback, analytics visibility is the number one request."),
            ("Sarah Chen", "Agreed. Let's prioritize the analytics dashboard for Phase 1."),
            ("Marcus Johnson", "Engineering can commit to a mid-April release for core metrics."),
            ("Priya Patel", "I'll need two weeks to finalize the detailed specification."),
            ("David Kim", "Customers also asked about mobile improvements, but that can wait."),
            ("Sarah Chen", "Let's defer the mobile refresh to Q3 to protect our timeline."),
            ("Marcus Johnson", "We should flag capacity risk if we add more scope mid-quarter."),
            ("Priya Patel", "I'll include acceptance criteria for each dashboard widget."),
            ("David Kim", "Can we add a customer feedback loop to our sprint rituals?"),
            ("Sarah Chen", "Great idea. Let's review top tickets every Friday."),
            ("Marcus Johnson", "I'll share the updated forecast with leadership by end of week."),
            ("Priya Patel", "Design review should happen weekly to avoid rework."),
            ("Sarah Chen", "I'll schedule a recurring design review starting next Monday."),
            ("David Kim", "Sales will communicate the phased rollout to key accounts."),
            ("Marcus Johnson", "Phase 2 can cover advanced filtering and exports."),
            ("Priya Patel", "I'll document dependencies with the data platform team."),
            ("Sarah Chen", "Any objections to the proposed timeline?"),
            ("David Kim", "Looks good from the customer side."),
            ("Marcus Johnson", "Engineering is aligned as long as scope stays fixed."),
            ("Priya Patel", "I'll circulate the spec draft by Wednesday."),
            ("Sarah Chen", "Perfect. Let's wrap up and track action items in Fireflies."),
        ],
    },
    {
        "title": "Engineering Sprint Retrospective",
        "description": "Bi-weekly retro for the platform engineering team.",
        "days_ago": 5,
        "duration_minutes": 45,
        "participant_emails": [
            "marcus.j@acme.io",
            "james.w@acme.io",
            "aisha.khan@acme.io",
            "tom.b@acme.io",
        ],
        "chapters": [
            ("What Went Well", "Strong collaboration on API migration.", 0, 600),
            ("What Didn't Go Well", "Late requirement changes caused rework.", 600, 1500),
            ("Action Planning", "Team agreed on clearer definition of done.", 1500, 2700),
        ],
        "summary": {
            "overview": "The platform team celebrated successful API migration while identifying requirement churn as the main blocker. The team committed to stricter definition-of-done standards.",
            "key_points": "1. API migration completed ahead of schedule\n2. Requirement changes mid-sprint caused 20% rework\n3. Definition of done will include integration tests\n4. PM sync moved to sprint start",
        },
        "action_items": [
            ("Update definition of done checklist", "James Wilson", 4, False),
            ("Book PM sync at sprint planning", "Aisha Khan", 2, True),
            ("Document API migration learnings", "Tom Bradley", 10, False),
        ],
        "transcript": [
            ("Marcus Johnson", "Welcome to our sprint retro. Let's start with what went well."),
            ("James Wilson", "The API migration shipped two days early."),
            ("Aisha Khan", "Pairing sessions helped us unblock authentication issues quickly."),
            ("Tom Bradley", "Our on-call rotation was smooth with no major incidents."),
            ("Marcus Johnson", "Great work. Now, what didn't go so well?"),
            ("James Wilson", "We had three requirement changes after sprint planning."),
            ("Aisha Khan", "That caused rework on the billing integration."),
            ("Tom Bradley", "Some stories lacked clear acceptance criteria."),
            ("Marcus Johnson", "Sounds like we need a tighter definition of done."),
            ("James Wilson", "I can update our team checklist to include integration tests."),
            ("Aisha Khan", "PM sync should happen at sprint start, not mid-sprint."),
            ("Tom Bradley", "I'll document lessons learned from the API migration."),
            ("Marcus Johnson", "Let's vote on our top improvement for next sprint."),
            ("James Wilson", "Definition of done with integration tests gets my vote."),
            ("Aisha Khan", "Same here. It would prevent last-minute surprises."),
            ("Tom Bradley", "We should also track rework percentage each sprint."),
            ("Marcus Johnson", "Agreed. I'll add rework metrics to our dashboard."),
            ("James Wilson", "I'll have the updated checklist ready by Thursday."),
            ("Aisha Khan", "I'll book the PM sync for Monday planning."),
            ("Tom Bradley", "Documentation draft will be ready next sprint."),
            ("Marcus Johnson", "Thanks everyone. Solid retro."),
        ],
    },
    {
        "title": "Customer Onboarding Strategy",
        "description": "Cross-functional discussion on improving time-to-value for new customers.",
        "days_ago": 8,
        "duration_minutes": 50,
        "participant_emails": [
            "emily.r@acme.io",
            "david.kim@acme.io",
            "sarah.chen@acme.io",
            "priya.patel@acme.io",
        ],
        "chapters": [
            ("Current State", "Average onboarding takes 21 days.", 0, 720),
            ("Pain Points", "Manual setup steps slow activation.", 720, 1800),
            ("Proposed Improvements", "Self-serve wizard and guided templates.", 1800, 3000),
        ],
        "summary": {
            "overview": "The team analyzed onboarding bottlenecks and proposed a self-serve wizard to reduce time-to-value from 21 to 10 days.",
            "key_points": "1. Current onboarding averages 21 days\n2. Manual data import is the top friction point\n3. Self-serve wizard proposed for Q2\n4. Success team to pilot guided templates",
        },
        "action_items": [
            ("Interview 10 recently onboarded customers", "Emily Rodriguez", 14, False),
            ("Prototype self-serve import wizard", "Priya Patel", 21, False),
            ("Define onboarding health metrics", "David Kim", 7, True),
        ],
        "transcript": [
            ("Emily Rodriguez", "Today we're focused on reducing customer time-to-value."),
            ("David Kim", "Sales reports that onboarding takes about three weeks on average."),
            ("Sarah Chen", "That's too long for mid-market accounts."),
            ("Priya Patel", "What's causing the biggest delays?"),
            ("Emily Rodriguez", "Manual data import and custom field mapping."),
            ("David Kim", "Enterprise clients want white-glove setup, but SMBs want speed."),
            ("Sarah Chen", "We need a self-serve path without sacrificing quality."),
            ("Priya Patel", "A guided import wizard could automate 80% of setup."),
            ("Emily Rodriguez", "Success team can pilot templates for common industries."),
            ("David Kim", "We should define clear onboarding health metrics."),
            ("Sarah Chen", "Time to first value should be our north star metric."),
            ("Priya Patel", "I'll prototype the wizard flow next sprint."),
            ("Emily Rodriguez", "I'll interview ten recently onboarded customers."),
            ("David Kim", "I'll draft metric definitions by next week."),
            ("Sarah Chen", "Target is ten days for SMB onboarding."),
            ("Priya Patel", "We'll need sample datasets for the wizard demo."),
            ("Emily Rodriguez", "I can provide anonymized customer examples."),
            ("David Kim", "Sales will communicate the faster onboarding in outreach."),
            ("Sarah Chen", "Let's reconvene in two weeks with customer insights."),
            ("Priya Patel", "I'll share wireframes before the next meeting."),
            ("Emily Rodriguez", "Success team is excited about guided templates."),
            ("David Kim", "This should improve our conversion from trial to paid."),
            ("Sarah Chen", "Great session. Let's execute on the action items."),
        ],
    },
    {
        "title": "Security Compliance Audit Prep",
        "description": "Pre-audit readiness review for SOC 2 Type II certification.",
        "days_ago": 12,
        "duration_minutes": 60,
        "participant_emails": [
            "james.w@acme.io",
            "aisha.khan@acme.io",
            "marcus.j@acme.io",
            "tom.b@acme.io",
        ],
        "chapters": [
            ("Audit Scope", "Reviewed controls for access, logging, and change management.", 0, 900),
            ("Gap Analysis", "Identified missing evidence for vendor reviews.", 900, 2400),
            ("Remediation Plan", "Assigned owners for each compliance gap.", 2400, 3600),
        ],
        "summary": {
            "overview": "The team prepared for the SOC 2 audit and identified gaps in vendor review documentation and access log retention.",
            "key_points": "1. Audit scheduled for next month\n2. Vendor review evidence incomplete for 3 vendors\n3. Access log retention policy needs update\n4. Remediation owners assigned with deadlines",
        },
        "action_items": [
            ("Complete vendor security questionnaires", "Aisha Khan", 10, False),
            ("Update access log retention policy", "James Wilson", 5, False),
            ("Collect change management evidence", "Tom Bradley", 7, True),
        ],
        "transcript": [
            ("James Wilson", "We have four weeks until the SOC 2 audit begins."),
            ("Aisha Khan", "I've mapped our controls to the auditor's request list."),
            ("Marcus Johnson", "Which areas are we most concerned about?"),
            ("Tom Bradley", "Change management evidence is mostly complete."),
            ("James Wilson", "Access log retention policy is outdated."),
            ("Aisha Khan", "Three vendor reviews are missing signed questionnaires."),
            ("Marcus Johnson", "We need owners for each remediation item."),
            ("Tom Bradley", "I can collect remaining deployment approval records."),
            ("James Wilson", "I'll update the log retention policy this week."),
            ("Aisha Khan", "I'll chase vendors for completed security forms."),
            ("Marcus Johnson", "Do we have evidence for quarterly access reviews?"),
            ("James Wilson", "Yes, HR and IT joint reviews are documented."),
            ("Aisha Khan", "Encryption at rest documentation is ready."),
            ("Tom Bradley", "Incident response drill records need one more entry."),
            ("Marcus Johnson", "Let's schedule a mock audit walkthrough."),
            ("James Wilson", "I'll coordinate with our external consultant."),
            ("Aisha Khan", "Vendor gap should close within ten days."),
            ("Tom Bradley", "Change tickets from Q1 are archived and searchable."),
            ("James Wilson", "Policy update goes to legal for review tomorrow."),
            ("Aisha Khan", "I'll send weekly status updates to leadership."),
            ("Marcus Johnson", "We're in decent shape if we close the vendor gaps."),
            ("Tom Bradley", "I'll finalize incident response evidence by Friday."),
            ("James Wilson", "Mock audit proposed for two weeks from today."),
            ("Aisha Khan", "Thanks team. Compliance is a team sport."),
        ],
    },
    {
        "title": "Marketing Campaign Launch Sync",
        "description": "Final alignment before the spring product launch campaign.",
        "days_ago": 1,
        "duration_minutes": 40,
        "participant_emails": [
            "emily.r@acme.io",
            "sarah.chen@acme.io",
            "david.kim@acme.io",
            "priya.patel@acme.io",
            "aisha.khan@acme.io",
        ],
        "chapters": [
            ("Campaign Overview", "Multi-channel launch across email, social, and webinars.", 0, 600),
            ("Messaging Review", "Aligned on value props and target segments.", 600, 1500),
            ("Launch Checklist", "Confirmed assets, dates, and owners.", 1500, 2400),
        ],
        "summary": {
            "overview": "Marketing and product aligned on messaging and launch logistics for the spring campaign targeting mid-market SaaS teams.",
            "key_points": "1. Launch date confirmed for April 15\n2. Primary message: faster insights, less manual work\n3. Webinar scheduled with product demo\n4. All creative assets approved except blog hero image",
        },
        "action_items": [
            ("Finalize blog hero image", "Emily Rodriguez", 2, False),
            ("Prepare demo script for webinar", "Priya Patel", 5, False),
            ("Send launch brief to sales team", "David Kim", 1, True),
        ],
        "transcript": [
            ("Emily Rodriguez", "Welcome to our final launch sync before go-live."),
            ("Sarah Chen", "Product is ready to support the April 15 launch date."),
            ("David Kim", "Sales has previewed the messaging and it's resonating."),
            ("Priya Patel", "Demo environment is stable for the webinar."),
            ("Aisha Khan", "Website updates are staged and ready to publish."),
            ("Emily Rodriguez", "Let's review the campaign overview quickly."),
            ("Sarah Chen", "We're targeting mid-market SaaS teams with 50-200 employees."),
            ("David Kim", "Primary pain point is manual reporting overhead."),
            ("Priya Patel", "Demo will highlight automated dashboards and alerts."),
            ("Emily Rodriguez", "Email sequence launches at 9 AM Eastern on launch day."),
            ("Aisha Khan", "Social posts are scheduled across LinkedIn and Twitter."),
            ("Sarah Chen", "Blog post is approved except for the hero image."),
            ("Emily Rodriguez", "Design is delivering the hero image by tomorrow."),
            ("David Kim", "I'll send the launch brief to the sales team today."),
            ("Priya Patel", "I need to finalize the webinar demo script."),
            ("Emily Rodriguez", "Webinar registration is at 320 signups so far."),
            ("Aisha Khan", "Landing page A/B test starts one week before launch."),
            ("Sarah Chen", "Support team has FAQ documentation ready."),
            ("David Kim", "Account executives requested one-pagers per vertical."),
            ("Emily Rodriguez", "Vertical one-pagers go out with the sales brief."),
            ("Priya Patel", "I'll run a dry run of the demo on Thursday."),
            ("Aisha Khan", "Monitoring is set up for launch day traffic spikes."),
            ("Emily Rodriguez", "Great work everyone. We're ready for April 15."),
            ("Sarah Chen", "Let's do a final check-in on launch morning."),
        ],
    },
]


def _build_transcript_segments(
    meeting_id: int,
    lines: list[tuple[str, str]],
    participant_map: dict[str, int],
) -> list[TranscriptSegment]:
    segments: list[TranscriptSegment] = []
    seconds_per_line = 12.0
    for index, (speaker, content) in enumerate(lines):
        start = index * seconds_per_line
        segments.append(
            TranscriptSegment(
                meeting_id=meeting_id,
                participant_id=participant_map.get(speaker),
                speaker_name=speaker,
                content=content,
                start_time_seconds=start,
                end_time_seconds=start + seconds_per_line,
                sequence=index + 1,
            )
        )
    return segments


def seed() -> None:
    db = SessionLocal()
    try:
        existing = db.scalar(select(func.count()).select_from(Meeting))
        if existing:
            print(f"Database already seeded with {existing} meetings. Skipping.")
            return

        participant_map: dict[str, Participant] = {}
        for data in PARTICIPANTS:
            participant = Participant(name=data["name"], email=data["email"])
            db.add(participant)
            participant_map[data["email"]] = participant
        db.flush()

        name_to_id = {participant.name: participant.id for participant in participant_map.values()}
        email_to_participant = {email: participant for email, participant in participant_map.items()}

        now = datetime.now(timezone.utc)

        for meeting_data in MEETINGS:
            start_time = now - timedelta(days=meeting_data["days_ago"], hours=2)
            end_time = start_time + timedelta(minutes=meeting_data["duration_minutes"])

            meeting = Meeting(
                title=meeting_data["title"],
                description=meeting_data["description"],
                start_time=start_time,
                end_time=end_time,
                status="completed",
            )
            db.add(meeting)
            db.flush()

            for index, email in enumerate(meeting_data["participant_emails"]):
                participant = email_to_participant[email]
                db.add(
                    MeetingParticipant(
                        meeting_id=meeting.id,
                        participant_id=participant.id,
                        role="host" if index == 0 else "attendee",
                    )
                )

            for sequence, (title, summary, start_sec, end_sec) in enumerate(
                meeting_data["chapters"], start=1
            ):
                db.add(
                    Chapter(
                        meeting_id=meeting.id,
                        title=title,
                        summary=summary,
                        start_time_seconds=float(start_sec),
                        end_time_seconds=float(end_sec),
                        sequence=sequence,
                    )
                )

            db.add(
                Summary(
                    meeting_id=meeting.id,
                    overview=meeting_data["summary"]["overview"],
                    key_points=meeting_data["summary"]["key_points"],
                )
            )

            for description, assignee, due_in_days, is_completed in meeting_data["action_items"]:
                db.add(
                    ActionItem(
                        meeting_id=meeting.id,
                        description=description,
                        assignee=assignee,
                        due_date=date.today() + timedelta(days=due_in_days),
                        is_completed=is_completed,
                    )
                )

            for segment in _build_transcript_segments(
                meeting.id,
                meeting_data["transcript"],
                name_to_id,
            ):
                db.add(segment)

        db.commit()
        print("Seeded 5 meetings with participants, transcripts, summaries, chapters, and action items.")
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()


def reset() -> None:
    db = SessionLocal()
    try:
        for model in (
            ActionItem,
            Chapter,
            Summary,
            TranscriptSegment,
            MeetingParticipant,
            Meeting,
            Participant,
        ):
            db.execute(delete(model))
        db.commit()
        print("Database cleared.")
    finally:
        db.close()


if __name__ == "__main__":
    seed()
