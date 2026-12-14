# Architecture rules

- Keep MQTT topic configuration in `supabase/functions/_shared/mqttTopics.ts`, shared by the command sender and dashboard, so command and feedback directions stay consistent.
- MQTT command functions connect only for the request lifetime; do not treat a configured feedback topic as an active listener, because completion reception requires a separate durable bridge or authenticated HTTP integration.