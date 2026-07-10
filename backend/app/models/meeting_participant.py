from sqlalchemy import ForeignKey, Index, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base
from app.models.mixins import TimestampMixin


class MeetingParticipant(Base, TimestampMixin):
    __tablename__ = "meeting_participants"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    meeting_id: Mapped[int] = mapped_column(
        ForeignKey("meetings.id", ondelete="CASCADE"),
        nullable=False,
    )
    participant_id: Mapped[int] = mapped_column(
        ForeignKey("participants.id", ondelete="CASCADE"),
        nullable=False,
    )
    role: Mapped[str] = mapped_column(String(50), nullable=False, default="attendee")

    meeting: Mapped["Meeting"] = relationship(back_populates="participant_links")
    participant: Mapped["Participant"] = relationship(back_populates="meeting_links")

    __table_args__ = (
        UniqueConstraint("meeting_id", "participant_id", name="uq_meeting_participant"),
        Index("ix_meeting_participants_meeting_id", "meeting_id"),
        Index("ix_meeting_participants_participant_id", "participant_id"),
    )
