import { useEffect, useRef } from "react";
import { Client } from "@stomp/stompjs";

export default function useLiveUpdates(topic, onMessage) {
  const handler = useRef(onMessage);

  useEffect(() => {
    handler.current = onMessage;
  });

  useEffect(() => {
    if (!topic) return;

    const scheme = window.location.protocol === "https:" ? "wss" : "ws";
    const client = new Client({
      brokerURL: `${scheme}://${window.location.host}/ws`,
      reconnectDelay: 3000,
      onConnect: () => {
        client.subscribe(topic, () => handler.current());
        handler.current();
      },
    });

    client.activate();
    return () => {
      client.deactivate();
    };
  }, [topic]);
}