from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from typing import List, Dict

router = APIRouter(tags=["websockets"])

class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[str, List[WebSocket]] = {
            "notifications": [],
            "darshan": []
        }

    async def connect(self, websocket: WebSocket, channel: str):
        await websocket.accept()
        if channel in self.active_connections:
            self.active_connections[channel].append(websocket)

    def disconnect(self, websocket: WebSocket, channel: str):
        if channel in self.active_connections:
            self.active_connections[channel].remove(websocket)

    async def send_personal_message(self, message: str, websocket: WebSocket):
        await websocket.send_text(message)

    async def broadcast(self, message: str, channel: str):
        if channel in self.active_connections:
            for connection in self.active_connections[channel]:
                await connection.send_text(message)

manager = ConnectionManager()

@router.websocket("/ws/notifications/{userId}")
async def notifications_endpoint(websocket: WebSocket, userId: str):
    await manager.connect(websocket, "notifications")
    try:
        while True:
            data = await websocket.receive_text()
            # Simple echo or logic for private notifications could go here
            await manager.send_personal_message(f"Notification for {userId}: {data}", websocket)
    except WebSocketDisconnect:
        manager.disconnect(websocket, "notifications")

@router.websocket("/ws/live-darshan/{templeId}")
async def darshan_endpoint(websocket: WebSocket, templeId: str):
    await manager.connect(websocket, "darshan")
    try:
        # Broadcast that a new viewer joined
        await manager.broadcast(f"New viewer joined temple {templeId}", "darshan")
        while True:
            await websocket.receive_text() # Keep connection alive
    except WebSocketDisconnect:
        manager.disconnect(websocket, "darshan")
        await manager.broadcast(f"Viewer left temple {templeId}", "darshan")
