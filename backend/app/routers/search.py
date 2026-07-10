from fastapi import APIRouter, Depends, Query
from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models import ActionItem, Meeting, Summary, TranscriptSegment
from app.schemas import GlobalSearchRequest, GlobalSearchResult

router = APIRouter(prefix="/search", tags=["search"])


@router.post("/global", response_model=list[GlobalSearchResult])
def global_search(
    request: GlobalSearchRequest,
    db: Session = Depends(get_db),
) -> list[GlobalSearchResult]:
    """Search across all meetings (titles, transcripts, summaries, action items)."""
    query = request.query.lower()
    results: list[GlobalSearchResult] = []
    
    # Search in meeting titles
    meetings = db.scalars(
        select(Meeting).where(Meeting.title.ilike(f"%{query}%"))
    ).all()
    
    for meeting in meetings:
        results.append(
            GlobalSearchResult(
                meeting_id=meeting.id,
                meeting_title=meeting.title,
                meeting_date=meeting.start_time,
                match_type="title",
                matched_text=meeting.title,
                context=None,
            )
        )
    
    # Search in transcript content
    transcripts = db.scalars(
        select(TranscriptSegment).where(
            TranscriptSegment.content.ilike(f"%{query}%")
        )
    ).all()
    
    for segment in transcripts:
        # Get context (surrounding text)
        content = segment.content.lower()
        idx = content.find(query)
        start = max(0, idx - 50)
        end = min(len(segment.content), idx + len(query) + 50)
        context = segment.content[start:end]
        
        results.append(
            GlobalSearchResult(
                meeting_id=segment.meeting_id,
                meeting_title="",  # Will be filled by frontend
                meeting_date=None,  # Will be filled by frontend
                match_type="transcript",
                matched_text=segment.content,
                context=f"...{context}...",
            )
        )
    
    # Search in summaries
    summaries = db.scalars(
        select(Summary).where(
            or_(
                Summary.overview.ilike(f"%{query}%"),
                Summary.key_points.ilike(f"%{query}%"),
            )
        )
    ).all()
    
    for summary in summaries:
        matched_field = "overview" if query in summary.overview.lower() else "key_points"
        matched_text = summary.overview if matched_field == "overview" else summary.key_points
        
        results.append(
            GlobalSearchResult(
                meeting_id=summary.meeting_id,
                meeting_title="",  # Will be filled by frontend
                meeting_date=None,  # Will be filled by frontend
                match_type="summary",
                matched_text=matched_text,
                context=None,
            )
        )
    
    # Search in action items
    action_items = db.scalars(
        select(ActionItem).where(
            ActionItem.description.ilike(f"%{query}%")
        )
    ).all()
    
    for item in action_items:
        results.append(
            GlobalSearchResult(
                meeting_id=item.meeting_id,
                meeting_title="",  # Will be filled by frontend
                meeting_date=None,  # Will be filled by frontend
                match_type="action_item",
                matched_text=item.description,
                context=None,
            )
        )
    
    # Sort by relevance (exact matches first, then partial)
    results.sort(key=lambda x: x.matched_text.lower().startswith(query), reverse=True)
    
    return results[:50]  # Limit to 50 results
