from fastapi import APIRouter

from app.schemas import MessageResponse

router = APIRouter(tags=["root"])


@router.get("/", response_model=MessageResponse)
def read_root() -> MessageResponse:
    return MessageResponse(message="Fireflies Backend Running")
