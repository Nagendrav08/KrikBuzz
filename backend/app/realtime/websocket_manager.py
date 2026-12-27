import asyncio

from collections import defaultdict


class ConnectionManager:

    def __init__(self):
        self.connections = defaultdict(set)

    def connect(self, match_id: str):
        queue = asyncio.Queue(maxsize=1000)

        self.connections[match_id].add(queue)

        return queue

    def disconnect(self, match_id: str, queue):
        clients = self.connections.get(match_id)

        if clients is None:
            return

        clients.discard(queue)

        if not clients:
            self.connections.pop(match_id, None)

    async def broadcast(
        self,
        match_id: str,
        message: dict,
    ):
        clients = list(
            self.connections.get(match_id, set())
        )

        for queue in clients:
            try:
                queue.put_nowait(message)

            except asyncio.QueueFull:
                self.disconnect(match_id, queue)

                while not queue.empty():
                    queue.get_nowait()

                queue.put_nowait(None)

    def connection_count(self, match_id: str):
        return len(
            self.connections.get(match_id, set())
        )


manager = ConnectionManager()
