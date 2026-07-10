from sqlalchemy import Index, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base
from app.models.mixins import TimestampMixin


class Participant(Base, TimestampMixin):
    __tablename__ = "participants"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    email: Mapped[str] = mapped_column(String(255), nullable=False, unique=True)

    meeting_links: Mapped[list["MeetingParticipant"]] = relationship(
        back_populates="participant",
        cascade="all, delete-orphan",
    )

    __table_args__ = (
        Index("ix_participants_name", "name"),
        Index("ix_participants_email", "email"),
    )
