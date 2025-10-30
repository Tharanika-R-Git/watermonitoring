#!/usr/bin/env python3
"""
QuaH₂O Raspberry Pi Sensor Reader
Reads water quality sensors and publishes data via MQTT
"""

import time
import json
import random
import paho.mqtt.client as mqtt
from datetime import datetime
import logging

# Configuration
DEVICE_ID = "RPI001"
USER_ID = "your-user-id-here"
MQTT_BROKER = "localhost"
MQTT_PORT = 1883
MQTT_USERNAME = ""
MQTT_PASSWORD = ""
READING_INTERVAL = 30  # seconds

# Setup logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

class WaterQualitySensor:
    def __init__(self):
        self.mqtt_client = None
        self.setup_mqtt()
    
    def setup_mqtt(self):
        """Initialize MQTT client"""
        self.mqtt_client = mqtt.Client(client_id=f"quah2o-{DEVICE_ID}")
        
        if MQTT_USERNAME and MQTT_PASSWORD:
            self.mqtt_client.username_pw_set(MQTT_USERNAME, MQTT_PASSWORD)
        
        self.mqtt_client.on_connect = self.on_connect
        self.mqtt_client.on_disconnect = self.on_disconnect
        self.mqtt_client.on_publish = self.on_publish
        
        try:
            self.mqtt_client.connect(MQTT_BROKER, MQTT_PORT, 60)
            self.mqtt_client.loop_start()
        except Exception as e:
            logger.error(f"Failed to connect to MQTT broker: {e}")
    
    def on_connect(self, client, userdata, flags, rc):
        if rc == 0:
            logger.info("Connected to MQTT broker")
        else:
            logger.error(f"Failed to connect to MQTT broker: {rc}")
    
    def on_disconnect(self, client, userdata, rc):
        logger.warning("Disconnected from MQTT broker")
    
    def on_publish(self, client, userdata, mid):
        logger.debug(f"Message published: {mid}")
    
    def read_ph_sensor(self):
        """Read pH sensor (simulated)"""
        # In real implementation, read from actual pH sensor
        # Example: ADC reading from pH probe
        return round(random.uniform(6.0, 8.5), 2)
    
    def read_tds_sensor(self):
        """Read TDS sensor (simulated)"""
        # In real implementation, read from TDS sensor
        # Example: Conductivity measurement
        return round(random.uniform(50, 400), 0)
    
    def read_turbidity_sensor(self):
        """Read turbidity sensor (simulated)"""
        # In real implementation, read from turbidity sensor
        # Example: Optical sensor reading
        return round(random.uniform(0.1, 1.2), 2)
    
    def read_orp_sensor(self):
        """Read ORP sensor (simulated)"""
        # In real implementation, read from ORP sensor
        # Example: Oxidation-reduction potential measurement
        return round(random.uniform(150, 800), 0)
    
    def read_sensors(self):
        """Read all sensors and return data"""
        try:
            data = {
                "deviceId": DEVICE_ID,
                "userId": USER_ID,
                "timestamp": datetime.utcnow().isoformat(),
                "parameters": {
                    "ph": self.read_ph_sensor(),
                    "tds": self.read_tds_sensor(),
                    "turbidity": self.read_turbidity_sensor(),
                    "orp": self.read_orp_sensor()
                },
                "location": {
                    "latitude": 28.6139,  # Example: New Delhi
                    "longitude": 77.2090,
                    "address": "Water Treatment Plant"
                }
            }
            
            logger.info(f"Sensor readings: pH={data['parameters']['ph']}, "
                       f"TDS={data['parameters']['tds']}, "
                       f"Turbidity={data['parameters']['turbidity']}, "
                       f"ORP={data['parameters']['orp']}")
            
            return data
            
        except Exception as e:
            logger.error(f"Error reading sensors: {e}")
            return None
    
    def publish_data(self, data):
        """Publish sensor data to MQTT"""
        if not data:
            return
        
        topic = f"quah2o/{DEVICE_ID}/data"
        payload = json.dumps(data)
        
        try:
            result = self.mqtt_client.publish(topic, payload, qos=1)
            if result.rc == mqtt.MQTT_ERR_SUCCESS:
                logger.info(f"Data published to {topic}")
            else:
                logger.error(f"Failed to publish data: {result.rc}")
        except Exception as e:
            logger.error(f"Error publishing data: {e}")
    
    def run(self):
        """Main sensor reading loop"""
        logger.info(f"Starting water quality monitoring for device {DEVICE_ID}")
        logger.info(f"Reading interval: {READING_INTERVAL} seconds")
        
        try:
            while True:
                # Read sensors
                sensor_data = self.read_sensors()
                
                # Publish to MQTT
                if sensor_data:
                    self.publish_data(sensor_data)
                
                # Wait for next reading
                time.sleep(READING_INTERVAL)
                
        except KeyboardInterrupt:
            logger.info("Sensor monitoring stopped by user")
        except Exception as e:
            logger.error(f"Unexpected error: {e}")
        finally:
            if self.mqtt_client:
                self.mqtt_client.loop_stop()
                self.mqtt_client.disconnect()

def main():
    """Main function"""
    sensor = WaterQualitySensor()
    sensor.run()

if __name__ == "__main__":
    main()