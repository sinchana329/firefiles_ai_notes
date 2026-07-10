from datetime import date, datetime

from pydantic import BaseModel, ConfigDict, Field


class MessageResponse(BaseModel):
    message: str


class HealthResponse(BaseModel):
    status: str


class ParticipantBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    email: str = Field(..., min_length=3, max_length=255)


class ParticipantResponse(ParticipantBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    updated_at: datetime


class MeetingParticipantResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    role: str
    participant: ParticipantResponse


class ChapterResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    summary: str | None
    start_time_seconds: float
    end_time_seconds: float
    sequence: int


class ActionItemResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    meeting_id: int
    description: str
    assignee: str | None
    due_date: date | None
    is_completed: bool
    created_at: datetime
    updated_at: datetime


class SummaryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    meeting_id: int
    overview: str
    key_points: str
    created_at: datetime
    updated_at: datetime


class TranscriptSegmentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    meeting_id: int
    participant_id: int | None
    speaker_name: str
    content: str
    start_time_seconds: float
    end_time_seconds: float
    sequence: int


class MeetingBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=500)
    description: str | None = None
    start_time: datetime
    end_time: datetime | None = None
    status: str = Field(default="completed", max_length=50)


class MeetingCreate(MeetingBase):
    participant_ids: list[int] = Field(default_factory=list)


class MeetingUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=500)
    description: str | None = None
    start_time: datetime | None = None
    end_time: datetime | None = None
    status: str | None = Field(default=None, max_length=50)
    participant_ids: list[int] | None = None


class MeetingListItem(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    description: str | None
    start_time: datetime
    end_time: datetime | None
    status: str
    created_at: datetime
    updated_at: datetime
    participants: list[ParticipantResponse]


class MeetingDetail(MeetingListItem):
    chapters: list[ChapterResponse]
    action_items: list[ActionItemResponse]
    summary: SummaryResponse | None


class ActionItemCreate(BaseModel):
    description: str = Field(..., min_length=1)
    assignee: str | None = Field(default=None, max_length=255)
    due_date: date | None = None
    is_completed: bool = False


class ActionItemUpdate(BaseModel):
    description: str | None = Field(default=None, min_length=1)
    assignee: str | None = Field(default=None, max_length=255)
    due_date: date | None = None
    is_completed: bool | None = None


class TagBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    color: str = Field(default="#6366f1", pattern=r"^#[0-9A-Fa-f]{6}$")


class TagCreate(TagBase):
    pass


class TagUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=100)
    color: str | None = Field(default=None, pattern=r"^#[0-9A-Fa-f]{6}$")


class TagResponse(TagBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    updated_at: datetime


class GlobalSearchRequest(BaseModel):
    query: str = Field(..., min_length=1, max_length=500)


class GlobalSearchResult(BaseModel):
    meeting_id: int
    meeting_title: str
    meeting_date: datetime
    match_type: str  # "title", "transcript", "summary", "action_item"
    matched_text: str
    context: str | None = None
