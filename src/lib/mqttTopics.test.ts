import { describe, expect, it } from 'vitest';
import { MQTT_PUBLISH_TOPIC, MQTT_SUBSCRIBE_TOPIC } from '../../supabase/functions/_shared/mqttTopics';

describe('machine MQTT topics (webtool perspective)', () => {
  it('publishes pump commands to the requested write topic', () => {
    expect(MQTT_PUBLISH_TOPIC).toBe('vishvam/perfume/write');
  });
  it('uses the requested data topic for machine feedback', () => {
    expect(MQTT_SUBSCRIBE_TOPIC).toBe('vishvam/perfume/data');
  });
});