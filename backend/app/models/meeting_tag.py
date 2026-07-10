from sqlalchemy import ForeignKey, Index
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base
from app.models.mixins import TimestampMixin


class MeetingTag(Base, TimestampMixin):
    __tablename__ = "meeting_tags"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    meeting_id: Mapped[int] = mapped_column(
        ForeignKey("meetings.id", ondelete="CASCADE"),
        nullable=False,
    )
    tag_id: Mapped[int] = mapped_column(
        ForeignKey("tags.id", ondelete="CASCADE"),
        nullable=False,
    )

    meeting: Mapped["Meeting"] = relationship(back_populates="tag_links")
    tag: Mapped["Tag"] = relationship(back_populates="meetings")

    __table_args__ = (
        Index("ix_meeting_tags_meeting_id", "meeting_id"),
        Index("ix_meeting_tags_tag_id", "tag_id"),
        Index("ix_meeting_tags_unique", "meeting_id", "tag_id", unique=True),
    )
