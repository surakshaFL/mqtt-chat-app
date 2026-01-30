// import "./index.css";
import { useEffect, useState } from "react";
import { client } from "./mqttClient";

const TOPIC = "chat/room/general";

function App() {
  const [username, setUsername] = useState("");
  const [joined, setJoined] = useState(false);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [status, setStatus] = useState("connecting");
  const [lastEvent, setLastEvent] = useState("");

  useEffect(() => {
    const onConnect = () => {
      console.log("Connected to MQTT");
      setStatus("connected");
      client.subscribe(TOPIC);
    };

    const onMessage = (_: string, payload: Uint8Array) => {
      try {
        const msg = JSON.parse(payload.toString());
        setMessages((prev) => [...prev, msg]);
        setLastEvent("message received");
      } catch (err) {
        console.error("Invalid message payload", err);
        setLastEvent("invalid payload");
      }
    };

    const onReconnect = () => {
      setStatus("reconnecting");
      setLastEvent("reconnect");
    };

    const onClose = () => {
      setStatus("closed");
      setLastEvent("close");
    };

    const onError = (err: unknown) => {
      console.error("MQTT error", err);
      setStatus("error");
      setLastEvent("error");
    };

    client.on("connect", onConnect);
    client.on("message", onMessage);
    client.on("reconnect", onReconnect);
    client.on("close", onClose);
    client.on("error", onError);

    return () => {
      // In React StrictMode (dev), effects mount/unmount twice.
      // Don't disconnect the shared client; just remove listeners.
      client.off("connect", onConnect);
      client.off("message", onMessage);
      client.off("reconnect", onReconnect);
      client.off("close", onClose);
      client.off("error", onError);
    };
  }, []);

  const sendMessage = () => {
    if (!message) return;

    const msg = {
      user: username,
      text: message,
      time: new Date().toLocaleTimeString(),
    };

    // Optimistic add so sender sees their own message immediately
    setMessages((prev) => [...prev, msg]);
    client.publish(TOPIC, JSON.stringify(msg));
    setMessage("");
  };

  if (!joined) {
    return (
      <div style={{ padding: 30 }}>
        <h2>MQTT Chat</h2>
        <input
          placeholder="Enter your name"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <button onClick={() => setJoined(true)}>Join</button>
      </div>
    );
  }

  return (
    <div style={{ padding: 30 }}>
      <h3>Room: General</h3>
      <div style={{ marginBottom: 8, fontSize: 12, color: "#666" }}>
        Status: {status} {lastEvent ? `• ${lastEvent}` : ""}
      </div>

      <div style={{ border: "1px solid #ccc", height: 300, overflowY: "auto" }}>
        {messages.map((m, i) => (
          <p key={i}>
            <b>{m.user}</b>: {m.text}
            <small> ({m.time})</small>
          </p>
        ))}
      </div>

      <input
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Type message"
      />
      <button onClick={sendMessage}>Send</button>
    </div>
  );
}

export default App;
