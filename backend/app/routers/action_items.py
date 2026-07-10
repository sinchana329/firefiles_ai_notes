from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.schemas import ActionItemCreate, ActionItemResponse, ActionItemUpdate
from app.services import ActionItemService

router = APIRouter(tags=["action-items"])


@router.post(
    "/meetings/{meeting_id}/action-items",
    response_model=ActionItemResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_action_item(
    meeting_id: int,
    payload: ActionItemCreate,
    db: Session = Depends(get_db),
) -> ActionItemResponse:
    service = ActionItemService(db)
    return service.create_action_item(
        meeting_id,
        description=payload.description,
        assignee=payload.assignee,
        due_date=payload.due_date,
        is_completed=payload.is_completed,
    )


@router.put("/action-items/{action_item_id}", response_model=ActionItemResponse)
def update_action_item(
    action_item_id: int,
    payload: ActionItemUpdate,
    db: Session = Depends(get_db),
) -> ActionItemResponse:
    service = ActionItemService(db)
    return service.update_action_item(
        action_item_id,
        **payload.model_dump(exclude_unset=True),
    )


@router.delete("/action-items/{action_item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_action_item(action_item_id: int, db: Session = Depends(get_db)) -> None:
    service = ActionItemService(db)
    service.delete_action_item(action_item_id)
