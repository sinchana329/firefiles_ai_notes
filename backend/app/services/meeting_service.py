from datetime import datetime

from sqlalchemy import or_, select
from sqlalchemy.orm import Session, joinedload, selectinload

from app.core.exceptions import BadRequestError, NotFoundError
from app.models import (
    ActionItem,
    Meeting,
    MeetingParticipant,
    MeetingTag,
    Participant,
    Summary,
    Tag,
    TranscriptSegment,
)
from app.schemas import MeetingCreate, MeetingUpdate


class MeetingService:
    def __init__(self, db: Session) -> None:
        self.db = db

    def _meeting_detail_query(self):
        return (
            select(Meeting)
            .options(
                selectinload(Meeting.participant_links).joinedload(MeetingParticipant.participant),
                selectinload(Meeting.tag_links).joinedload(MeetingTag.tag),
                selectinload(Meeting.chapters),
                selectinload(Meeting.action_items),
                joinedload(Meeting.summary),
            )
        )

    def list_meetings(
        self,
        *,
        search: str | None = None,
        participant: str | None = None,
        date_from: datetime | None = None,
        date_to: datetime | None = None,
        tag_id: int | None = None,
    ) -> list[Meeting]:
        query = (
            select(Meeting)
            .options(
                selectinload(Meeting.participant_links).joinedload(MeetingParticipant.participant)
            )
            .order_by(Meeting.start_time.desc())
        )

        if search:
            query = query.where(Meeting.title.ilike(f"%{search}%"))

        if date_from:
            query = query.where(Meeting.start_time >= date_from)

        if date_to:
            query = query.where(Meeting.start_time <= date_to)

        if participant:
            query = (
                query.join(Meeting.participant_links)
                .join(MeetingParticipant.participant)
                .where(
                    or_(
                        Participant.name.ilike(f"%{participant}%"),
                        Participant.email.ilike(f"%{participant}%"),
                    )
                )
                .distinct()
            )

        if tag_id:
            query = (
                query.join(Meeting.tag_links)
                .where(MeetingTag.tag_id == tag_id)
                .distinct()
            )

        return list(self.db.scalars(query).unique().all())

    def get_meeting(self, meeting_id: int) -> Meeting:
        meeting = self.db.scalar(self._meeting_detail_query().where(Meeting.id == meeting_id))
        if not meeting:
            raise NotFoundError("Meeting", meeting_id)
        return meeting

    def create_meeting(self, payload: MeetingCreate) -> Meeting:
        participants = self._resolve_participants(payload.participant_ids)
        meeting = Meeting(
            title=payload.title,
            description=payload.description,
            start_time=payload.start_time,
            end_time=payload.end_time,
            status=payload.status,
        )
        self.db.add(meeting)
        self.db.flush()

        for participant in participants:
            self.db.add(
                MeetingParticipant(
                    meeting_id=meeting.id,
                    participant_id=participant.id,
                    role="host" if participants.index(participant) == 0 else "attendee",
                )
            )

        self.db.commit()
        return self.get_meeting(meeting.id)

    def update_meeting(self, meeting_id: int, payload: MeetingUpdate) -> Meeting:
        meeting = self.get_meeting(meeting_id)
        update_data = payload.model_dump(exclude_unset=True, exclude={"participant_ids"})

        for field, value in update_data.items():
            setattr(meeting, field, value)

        if payload.participant_ids is not None:
            participants = self._resolve_participants(payload.participant_ids)
            meeting.participant_links.clear()
            self.db.flush()
            for index, participant in enumerate(participants):
                self.db.add(
                    MeetingParticipant(
                        meeting_id=meeting.id,
                        participant_id=participant.id,
                        role="host" if index == 0 else "attendee",
                    )
                )

        self.db.commit()
        return self.get_meeting(meeting_id)

    def delete_meeting(self, meeting_id: int) -> None:
        meeting = self.get_meeting(meeting_id)
        self.db.delete(meeting)
        self.db.commit()

    def get_transcript(self, meeting_id: int) -> list[TranscriptSegment]:
        self.get_meeting(meeting_id)
        return list(
            self.db.scalars(
                select(TranscriptSegment)
                .where(TranscriptSegment.meeting_id == meeting_id)
                .order_by(TranscriptSegment.sequence)
            ).all()
        )

    def get_summary(self, meeting_id: int) -> Summary:
        self.get_meeting(meeting_id)
        summary = self.db.scalar(select(Summary).where(Summary.meeting_id == meeting_id))
        if not summary:
            raise NotFoundError("Summary", meeting_id)
        return summary

    def _resolve_participants(self, participant_ids: list[int]) -> list[Participant]:
        if not participant_ids:
            return []

        participants = list(
            self.db.scalars(
                select(Participant).where(Participant.id.in_(participant_ids))
            ).all()
        )

        if len(participants) != len(set(participant_ids)):
            found_ids = {participant.id for participant in participants}
            missing = sorted(set(participant_ids) - found_ids)
            raise BadRequestError(f"Participants not found: {missing}")

        return participants


class ActionItemService:
    def __init__(self, db: Session) -> None:
        self.db = db

    def create_action_item(
        self,
        meeting_id: int,
        *,
        description: str,
        assignee: str | None = None,
        due_date=None,
        is_completed: bool = False,
    ) -> ActionItem:
        meeting = self.db.get(Meeting, meeting_id)
        if not meeting:
            raise NotFoundError("Meeting", meeting_id)

        action_item = ActionItem(
            meeting_id=meeting_id,
            description=description,
            assignee=assignee,
            due_date=due_date,
            is_completed=is_completed,
        )
        self.db.add(action_item)
        self.db.commit()
        self.db.refresh(action_item)
        return action_item

    def update_action_item(self, action_item_id: int, **fields) -> ActionItem:
        action_item = self.db.get(ActionItem, action_item_id)
        if not action_item:
            raise NotFoundError("ActionItem", action_item_id)

        for field, value in fields.items():
            if value is not None or field == "is_completed":
                setattr(action_item, field, value)

        self.db.commit()
        self.db.refresh(action_item)
        return action_item

    def delete_action_item(self, action_item_id: int) -> None:
        action_item = self.db.get(ActionItem, action_item_id)
        if not action_item:
            raise NotFoundError("ActionItem", action_item_id)
        self.db.delete(action_item)
        self.db.commit()
