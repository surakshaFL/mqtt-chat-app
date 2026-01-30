import mqtt from "mqtt";

const MQTT_URL = "wss://broker.hivemq.com:8884/mqtt";

export const client = mqtt.connect(MQTT_URL, {
  clientId: "chat_" + Math.random().toString(16).slice(2),
  clean: true,
  reconnectPeriod: 1000,
});
