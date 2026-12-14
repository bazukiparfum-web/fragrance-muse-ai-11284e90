# Architecture rules

- Keep MQTT topic configuration in `supabase/functions/_shared/mqttTopics.ts`, shared by the command sender and dashboard, so command and feedback directions stay consistent.
- MQTT command functions connect only for the request lifetime; machine completion arrives over HTTPS at the `machine-feedback` function (HMI POST or HiveMQ webhook bridge), which only moves jobs that are `in_progress`.
- Production queue completion side effects (Formula Library insert, 500-row cap trimming oldest completed jobs) live in the `production_queue_after_change` DB trigger so every completion path behaves the same.