from sqlalchemy import Index, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base
from app.models.mixins import TimestampMixin


class Tag(Base, TimestampMixin):
    __tablename__ = "tags"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(100), nullable=False, unique=True)
    color: Mapped[str] = mapped_column(String(7), nullable=False, default="#6366f1")

    meetings: Mapped[list["MeetingTag"]] = relationship(
        back_populates="tag",
        cascade="all, delete-orphan",
    )

    __table_args__ = (
        Index("ix_tags_name", "name"),
    )
