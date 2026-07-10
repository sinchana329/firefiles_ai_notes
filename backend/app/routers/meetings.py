from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, Query, UploadFile, status
from fastapi.responses import Response
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models import MeetingTag, Tag, TranscriptSegment
from app.schemas import (
    MeetingCreate,
    MeetingDetail,
    MeetingListItem,
    MeetingUpdate,
    ParticipantResponse,
    SummaryResponse,
    TagResponse,
    TranscriptSegmentResponse,
)
from app.services import MeetingService

router = APIRouter(prefix="/meetings", tags=["meetings"])


def _to_list_item(meeting) -> MeetingListItem:
    return MeetingListItem(
        id=meeting.id,
        title=meeting.title,
        description=meeting.description,
        start_time=meeting.start_time,
        end_time=meeting.end_time,
        status=meeting.status,
        created_at=meeting.created_at,
        updated_at=meeting.updated_at,
        participants=[
            ParticipantResponse.model_validate(link.participant)
            for link in meeting.participant_links
        ],
    )


def _to_detail(meeting) -> MeetingDetail:
    return MeetingDetail(
        **_to_list_item(meeting).model_dump(),
        chapters=meeting.chapters,
        action_items=meeting.action_items,
        summary=meeting.summary,
    )


@router.get("", response_model=list[MeetingListItem])
def list_meetings(
    search: str | None = Query(default=None, description="Search meetings by title"),
    participant: str | None = Query(
        default=None,
        description="Filter by participant name or email",
    ),
    date_from: datetime | None = Query(default=None, description="Filter meetings on or after this date"),
    date_to: datetime | None = Query(default=None, description="Filter meetings on or before this date"),
    tag_id: int | None = Query(default=None, description="Filter by tag ID"),
    db: Session = Depends(get_db),
) -> list[MeetingListItem]:
    service = MeetingService(db)
    meetings = service.list_meetings(
        search=search,
        participant=participant,
        date_from=date_from,
        date_to=date_to,
        tag_id=tag_id,
    )
    return [_to_list_item(meeting) for meeting in meetings]


@router.get("/{meeting_id}", response_model=MeetingDetail)
def get_meeting(meeting_id: int, db: Session = Depends(get_db)) -> MeetingDetail:
    service = MeetingService(db)
    return _to_detail(service.get_meeting(meeting_id))


@router.post("", response_model=MeetingDetail, status_code=status.HTTP_201_CREATED)
def create_meeting(payload: MeetingCreate, db: Session = Depends(get_db)) -> MeetingDetail:
    service = MeetingService(db)
    return _to_detail(service.create_meeting(payload))


@router.put("/{meeting_id}", response_model=MeetingDetail)
def update_meeting(
    meeting_id: int,
    payload: MeetingUpdate,
    db: Session = Depends(get_db),
) -> MeetingDetail:
    service = MeetingService(db)
    return _to_detail(service.update_meeting(meeting_id, payload))


@router.delete("/{meeting_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_meeting(meeting_id: int, db: Session = Depends(get_db)) -> None:
    service = MeetingService(db)
    service.delete_meeting(meeting_id)


@router.get("/{meeting_id}/transcript", response_model=list[TranscriptSegmentResponse])
def get_transcript(meeting_id: int, db: Session = Depends(get_db)) -> list[TranscriptSegmentResponse]:
    service = MeetingService(db)
    return service.get_transcript(meeting_id)


@router.get("/{meeting_id}/summary", response_model=SummaryResponse)
def get_summary(meeting_id: int, db: Session = Depends(get_db)) -> SummaryResponse:
    service = MeetingService(db)
    return service.get_summary(meeting_id)


@router.get("/{meeting_id}/tags", response_model=list[TagResponse])
def get_meeting_tags(meeting_id: int, db: Session = Depends(get_db)) -> list[TagResponse]:
    """Get all tags for a meeting."""
    service = MeetingService(db)
    meeting = service.get_meeting(meeting_id)
    tags = [link.tag for link in meeting.tag_links]
    return tags


@router.post("/{meeting_id}/tags/{tag_id}", status_code=status.HTTP_201_CREATED)
def add_tag_to_meeting(meeting_id: int, tag_id: int, db: Session = Depends(get_db)) -> None:
    """Add a tag to a meeting."""
    service = MeetingService(db)
    meeting = service.get_meeting(meeting_id)
    tag = db.scalar(select(Tag).where(Tag.id == tag_id))
    if not tag:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Tag not found",
        )
    
    # Check if already tagged
    existing = db.scalar(
        select(MeetingTag).where(
            MeetingTag.meeting_id == meeting_id,
            MeetingTag.tag_id == tag_id
        )
    )
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Tag already added to meeting",
        )
    
    meeting_tag = MeetingTag(meeting_id=meeting_id, tag_id=tag_id)
    db.add(meeting_tag)
    db.commit()


@router.delete("/{meeting_id}/tags/{tag_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_tag_from_meeting(meeting_id: int, tag_id: int, db: Session = Depends(get_db)) -> None:
    """Remove a tag from a meeting."""
    service = MeetingService(db)
    meeting = service.get_meeting(meeting_id)
    
    meeting_tag = db.scalar(
        select(MeetingTag).where(
            MeetingTag.meeting_id == meeting_id,
            MeetingTag.tag_id == tag_id
        )
    )
    if not meeting_tag:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Tag not found on meeting",
        )
    
    db.delete(meeting_tag)
    db.commit()


@router.post("/{meeting_id}/upload-transcript", response_model=list[TranscriptSegmentResponse])
async def upload_transcript(
    meeting_id: int,
    file: UploadFile,
    db: Session = Depends(get_db),
) -> list[TranscriptSegmentResponse]:
    """Upload a transcript file (.txt, .json, .vtt) and generate transcript segments."""
    service = MeetingService(db)
    meeting = service.get_meeting(meeting_id)
    
    # Validate file type
    if not file.filename:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No file provided",
        )
    
    file_ext = file.filename.split(".")[-1].lower()
    if file_ext not in ["txt", "json", "vtt"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid file type. Only .txt, .json, and .vtt are supported",
        )
    
    # Read file content
    content = await file.read()
    content_str = content.decode("utf-8")
    
    # Parse based on file type
    segments: list[TranscriptSegment] = []
    
    if file_ext == "txt":
        # Simple text format - each line is a segment
        lines = content_str.strip().split("\n")
        for idx, line in enumerate(lines):
            if line.strip():
                segments.append(
                    TranscriptSegment(
                        meeting_id=meeting_id,
                        participant_id=None,
                        speaker_name="Unknown",
                        content=line.strip(),
                        start_time_seconds=float(idx * 12),
                        end_time_seconds=float((idx + 1) * 12),
                        sequence=idx + 1,
                    )
                )
    
    elif file_ext == "json":
        # JSON format - expect array of segments
        import json
        try:
            data = json.loads(content_str)
            if isinstance(data, list):
                for idx, item in enumerate(data):
                    segments.append(
                        TranscriptSegment(
                            meeting_id=meeting_id,
                            participant_id=item.get("participant_id"),
                            speaker_name=item.get("speaker_name", "Unknown"),
                            content=item.get("content", ""),
                            start_time_seconds=float(item.get("start_time_seconds", idx * 12)),
                            end_time_seconds=float(item.get("end_time_seconds", (idx + 1) * 12)),
                            sequence=idx + 1,
                        )
                    )
        except json.JSONDecodeError:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid JSON format",
            )
    
    elif file_ext == "vtt":
        # WebVTT format - parse timestamps and text
        lines = content_str.strip().split("\n")
        current_speaker = "Unknown"
        current_start = 0.0
        idx = 0
        
        for line in lines:
            line = line.strip()
            if "-->" in line:
                # Parse timestamp line: 00:00:00.000 --> 00:00:12.000
                parts = line.split("-->")
                if len(parts) == 2:
                    time_str = parts[0].strip()
                    # Parse time string to seconds
                    time_parts = time_str.split(":")
                    if len(time_parts) == 3:
                        hours, minutes, seconds = time_parts
                        current_start = float(hours) * 3600 + float(minutes) * 60 + float(seconds)
            elif line and not line.startswith("WEBVTT") and "-->" not in line:
                # This is content
                segments.append(
                    TranscriptSegment(
                        meeting_id=meeting_id,
                        participant_id=None,
                        speaker_name=current_speaker,
                        content=line,
                        start_time_seconds=current_start,
                        end_time_seconds=current_start + 12,
                        sequence=idx + 1,
                    )
                )
                idx += 1
                current_start += 12
    
    # Clear existing segments
    db.execute(
        select(TranscriptSegment).where(TranscriptSegment.meeting_id == meeting_id)
    )
    for existing in db.scalars(
        select(TranscriptSegment).where(TranscriptSegment.meeting_id == meeting_id)
    ).all():
        db.delete(existing)
    
    # Add new segments
    for segment in segments:
        db.add(segment)
    
    db.commit()
    
    return segments


@router.get("/{meeting_id}/export/txt")
def export_transcript_txt(meeting_id: int, db: Session = Depends(get_db)) -> Response:
    """Export meeting transcript as plain text."""
    service = MeetingService(db)
    meeting = service.get_meeting(meeting_id)
    transcript = service.get_transcript(meeting_id)
    
    lines = [
        f"Meeting: {meeting.title}",
        f"Date: {meeting.start_time.strftime('%Y-%m-%d %H:%M:%S')}",
        f"Description: {meeting.description or 'N/A'}",
        "",
        "=" * 80,
        "TRANSCRIPT",
        "=" * 80,
        "",
    ]
    
    for segment in transcript:
        timestamp = f"[{int(segment.start_time_seconds // 60):02d}:{int(segment.start_time_seconds % 60):02d}]"
        lines.append(f"{timestamp} {segment.speaker_name}: {segment.content}")
    
    content = "\n".join(lines)
    
    return Response(
        content=content,
        media_type="text/plain",
        headers={
            "Content-Disposition": f"attachment; filename={meeting.title}_transcript.txt"
        }
    )


@router.get("/{meeting_id}/export/markdown")
def export_transcript_markdown(meeting_id: int, db: Session = Depends(get_db)) -> Response:
    """Export meeting transcript as Markdown."""
    service = MeetingService(db)
    meeting = service.get_meeting(meeting_id)
    transcript = service.get_transcript(meeting_id)
    summary = meeting.summary
    
    lines = [
        f"# {meeting.title}",
        "",
        f"**Date:** {meeting.start_time.strftime('%Y-%m-%d %H:%M:%S')}",
        f"**Description:** {meeting.description or 'N/A'}",
        "",
        "---",
        "",
        "## Summary",
        "",
    ]
    
    if summary:
        lines.append(summary.overview)
        lines.append("")
        lines.append("### Key Points")
        lines.append("")
        lines.append(summary.key_points)
        lines.append("")
    
    lines.append("---")
    lines.append("")
    lines.append("## Transcript")
    lines.append("")
    
    for segment in transcript:
        timestamp = f"[{int(segment.start_time_seconds // 60):02d}:{int(segment.start_time_seconds % 60):02d}]"
        lines.append(f"**{timestamp} {segment.speaker_name}:** {segment.content}")
        lines.append("")
    
    content = "\n".join(lines)
    
    return Response(
        content=content,
        media_type="text/markdown",
        headers={
            "Content-Disposition": f"attachment; filename={meeting.title}_transcript.md"
        }
    )
