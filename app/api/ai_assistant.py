
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from app.ai_tools.executor import (
    confirm_tool_execution,
    reject_tool_execution,
)
from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.user import User
from app.repositories import ai_assistant_repository as repository
from app.schemas.ai_assistant import (
    ChatRequest,
    ChatResponse,
    ConversationCreate,
    ConversationDetailResponse,
    ConversationResponse,
    ConversationStatus,
)
from app.services.ai_assistant_service import (
    AIAssistantService,
    AIAssistantServiceError,
    AIAssistantConversationError,
    AIAssistantGenerationError,
)
from fastapi import WebSocket, WebSocketDisconnect
from app.core.security import decode_access_token
from app.models.user_session import UserSession
from datetime import datetime, timezone

from fastapi.encoders import jsonable_encoder
from uuid import UUID
import logging
import traceback


logger = logging.getLogger(__name__)
router = APIRouter(
    prefix="/ai",
    tags=["AI Assistant"],

)


# ------------------------------------------------------------
# CREATE CONVERSATION
# ------------------------------------------------------------

@router.post(
    "/conversations",
    response_model=ConversationResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_conversation(
    request: ConversationCreate,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
):
    conversation = repository.create_conversation(
        db=db,
        user_id=current_user.user_id,
        title=request.title,
    )

    db.commit()
    db.refresh(conversation)

    return conversation


# ------------------------------------------------------------
# LIST USER CONVERSATIONS
# ------------------------------------------------------------

@router.get(
    "/conversations",
    response_model=list[ConversationResponse],
)
def list_conversations(
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
    conversation_status: Annotated[
        ConversationStatus | None,
        Query(alias="status"),
    ] = None,
    skip: Annotated[int, Query(ge=0)] = 0,
    limit: Annotated[int, Query(ge=1, le=100)] = 20,
):
    return repository.get_user_conversations(
        db=db,
        user_id=current_user.user_id,
        conversation_status=conversation_status,
        skip=skip,
        limit=limit,
    )


# ------------------------------------------------------------
# GET CONVERSATION WITH MESSAGE HISTORY
# ------------------------------------------------------------

@router.get(
    "/conversations/{conversation_id}",
    response_model=ConversationDetailResponse,
)
def get_conversation(
    conversation_id: int,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
):
    conversation = repository.get_conversation_by_id(
        db=db,
        conversation_id=conversation_id,
        user_id=current_user.user_id,
    )

    if conversation is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Conversation not found.",
        )

    messages = repository.get_conversation_messages(
        db=db,
        conversation_id=conversation_id,
    )

    return {
        "conversation_id": conversation.conversation_id,
        "user_id": conversation.user_id,
        "title": conversation.title,
        "status": conversation.status,
        "started_at": conversation.started_at,
        "last_message_at": conversation.last_message_at,
        "ended_at": conversation.ended_at,
        "messages": messages,
    }


# ------------------------------------------------------------
# CLOSE CONVERSATION
# ------------------------------------------------------------

@router.post(
    "/conversations/{conversation_id}/close",
    response_model=ConversationResponse,
)
def close_conversation(
    conversation_id: int,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
):
    conversation = repository.get_conversation_by_id(
        db=db,
        conversation_id=conversation_id,
        user_id=current_user.user_id,
    )

    if conversation is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Conversation not found.",
        )

    if conversation.status != "active":
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Only active conversations can be closed.",
        )

    repository.update_conversation_status(
        conversation=conversation,
        new_status="closed",
    )

    db.commit()
    db.refresh(conversation)

    return conversation


# ------------------------------------------------------------
# ARCHIVE CONVERSATION
# ------------------------------------------------------------

@router.post(
    "/conversations/{conversation_id}/archive",
    response_model=ConversationResponse,
)
def archive_conversation(
    conversation_id: int,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
):
    conversation = repository.get_conversation_by_id(
        db=db,
        conversation_id=conversation_id,
        user_id=current_user.user_id,
    )

    if conversation is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Conversation not found.",
        )

    if conversation.status == "archived":
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Conversation is already archived.",
        )

    repository.update_conversation_status(
        conversation=conversation,
        new_status="archived",
    )

    db.commit()
    db.refresh(conversation)

    return conversation


# ------------------------------------------------------------
# AI CHAT
# ------------------------------------------------------------


#-----------------------------------------------------------
#websocket endpoint for AI chat
#-----------------------------------------------------------

@router.websocket("/ws")
async def ai_assistant_websocket(
    websocket: WebSocket,
):
    print("AI WEBSOCKET ENDPOINT REACHED", flush=True)

    await websocket.accept()

    db_generator = get_db()
    db = next(db_generator)

    try:
        # Receive authentication details.
        auth_data = await websocket.receive_json()

        token = auth_data.get("access_token")
        conversation_id = auth_data.get("conversation_id")

        if not token:
            await websocket.send_json({
                "type": "error",
                "message": "Access token is missing.",
            })
            await websocket.close(code=1008)
            return

        # Authenticate user.
        current_user = authenticate_websocket_user(
            token=token,
            db=db,
        )

        await websocket.send_json({
            "type": "connected",
            "message": "AI Assistant connected successfully.",
        })

        # Receive chat messages.
        while True:
            data = await websocket.receive_json()

            message = data.get("message")

            if not message or not message.strip():
                await websocket.send_json({
                    "type": "error",
                    "message": "Message cannot be empty.",
                })
                continue

            service = AIAssistantService()

            result = service.chat(
                db=db,
                current_user=current_user,
                message=message,
                conversation_id=conversation_id,
            )

            await websocket.send_json({
                "type": "response",
                "data": jsonable_encoder(result),
            })

    except WebSocketDisconnect:
        print("AI WebSocket disconnected by client.", flush=True)

    except Exception as exc:
        print("WEBSOCKET ERROR:", repr(exc), flush=True)
        traceback.print_exc()

        try:
            await websocket.send_json({
                "type": "error",
                "message": "Unable to process the AI Assistant request.",
            })
        except Exception:
            pass

    finally:
        db_generator.close()


def authenticate_websocket_user(
    token: str,
    db: Session,
) -> User:

    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid authentication credentials",
    )

    payload = decode_access_token(token)

    if payload is None:
        raise credentials_exception

    user_id = payload.get("sub")
    session_id = payload.get("sid")
    token_jti = payload.get("jti")

    if not user_id or not session_id or not token_jti:
        raise credentials_exception

    try:
        user_id = int(user_id)
        session_id = int(session_id)
        token_jti = UUID(str(token_jti))

    except (TypeError, ValueError, AttributeError):
        raise credentials_exception

    if user_id <= 0 or session_id <= 0:
        raise credentials_exception

    user = (
        db.query(User)
        .filter(
            User.user_id == user_id,
            User.is_active.is_(True),
        )
        .first()
    )

    if user is None:
        raise credentials_exception

    user_session = (
        db.query(UserSession)
        .filter(
            UserSession.session_id == session_id,
            UserSession.user_id == user_id,
            UserSession.access_token_jti == token_jti,
            UserSession.revoked_at.is_(None),
            UserSession.expires_at > datetime.now(timezone.utc),
        )
        .first()
    )

    if user_session is None:
        raise credentials_exception

    return user
#-----------------------------------------------------------
@router.post(
    "/chat",
    response_model=ChatResponse,
    status_code=status.HTTP_200_OK,
)
def chat_with_assistant(
    request: ChatRequest,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
):
    """
    Send a message to the AI HRMS Assistant.

    Creates a conversation when conversation_id is not supplied.
    Existing conversations are accessible only to their owners.
    """

    service = AIAssistantService()

    try:
        return service.chat(
            db=db,
            current_user=current_user,
            message=request.message,
            conversation_id=request.conversation_id,
        )

    except AIAssistantConversationError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        ) from exc

    except AIAssistantGenerationError as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="The AI Assistant could not generate a response.",
        ) from exc

    except AIAssistantServiceError as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="The AI Assistant could not process your request.",
        ) from exc


#------------------------------------------------------------


# ------------------------------------------------------------
# CONFIRM PENDING TOOL EXECUTION
# ------------------------------------------------------------

@router.post(
    "/conversations/{conversation_id}/tool-executions/{execution_id}/confirm",
    status_code=status.HTTP_200_OK,
)
def confirm_ai_tool_execution(
    conversation_id: int,
    execution_id: int,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
):
    return confirm_tool_execution(
        db=db,
        execution_id=execution_id,
        conversation_id=conversation_id,
        current_user=current_user,
    )


# ------------------------------------------------------------
# REJECT PENDING TOOL EXECUTION
# ------------------------------------------------------------

@router.post(
    "/conversations/{conversation_id}/tool-executions/{execution_id}/reject",
    status_code=status.HTTP_200_OK,
)
def reject_ai_tool_execution(
    conversation_id: int,
    execution_id: int,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
):
    return reject_tool_execution(
        db=db,
        execution_id=execution_id,
        conversation_id=conversation_id,
        current_user=current_user,
    )

