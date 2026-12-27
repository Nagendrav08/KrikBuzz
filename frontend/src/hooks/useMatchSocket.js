import {
  useEffect,
  useRef,
  useState,
} from "react";

export function useMatchSocket({
  matchId,
  enabled,
  initialSeq,
  onEvent,
  onReconnect,
}) {
  const [status, setStatus] = useState("connecting");

  const lastSeqRef = useRef(initialSeq);
  const eventRef = useRef(onEvent);
  const reconnectRef = useRef(onReconnect);

  useEffect(() => {
    eventRef.current = onEvent;
    reconnectRef.current = onReconnect;
  }, [onEvent, onReconnect]);

  useEffect(() => {
    if (!enabled) return;

    let socket;
    let reconnectTimer;
    let disposed = false;
    let retryDelay = 1000;
    let connectedBefore = false;

    lastSeqRef.current = initialSeq;

    function connect() {
      if (disposed) return;

      setStatus(
        connectedBefore
          ? "reconnecting"
          : "connecting"
      );

      const url = new URL(
        import.meta.env.VITE_WS_URL
      );

      url.searchParams.set("matchId", matchId);

      url.searchParams.set(
        "since",
        String(lastSeqRef.current)
      );

      socket = new WebSocket(url.toString());

      socket.onopen = () => {
        if (disposed) return;

        setStatus("connected");
        retryDelay = 1000;

        if (connectedBefore) {
          reconnectRef.current?.();
        }

        connectedBefore = true;
      };

      socket.onmessage = (event) => {
        if (disposed) return;

        try {
          const data = JSON.parse(event.data);

          if (data.type === "ball") {
            if (!Number.isInteger(data.seq)) {
              return;
            }

            if (data.seq <= lastSeqRef.current) {
              return;
            }

            if (
              data.seq !== lastSeqRef.current + 1
            ) {
              socket.close();
              return;
            }

            eventRef.current?.(data);

            lastSeqRef.current = data.seq;
          } else {
            eventRef.current?.(data);
          }

        } catch (error) {
          console.error(
            "Invalid WebSocket event:",
            error
          );
        }
      };

      socket.onerror = () => {
        if (!disposed) {
          setStatus("reconnecting");
        }
      };

      socket.onclose = () => {
        if (disposed) return;

        setStatus("reconnecting");

        reconnectTimer = setTimeout(
          connect,
          retryDelay
        );

        retryDelay = Math.min(
          retryDelay * 2,
          15000
        );
      };
    }

    connect();

    return () => {
      disposed = true;

      clearTimeout(reconnectTimer);

      if (socket) {
        socket.onopen = null;
        socket.onmessage = null;
        socket.onerror = null;
        socket.onclose = null;

        socket.close();
      }
    };

  }, [matchId, enabled, initialSeq]);

  return { status };
}
