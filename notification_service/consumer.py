import pika
import time
import os
import json
from dotenv import load_dotenv

load_dotenv()

RABBITMQ_HOST = os.getenv("RABBITMQ_HOST", "rabbitmq")

def callback(ch, method, properties, body):
    data = json.loads(body)
    print(f"📬 Notificación recibida: {data}")
    ch.basic_ack(delivery_tag=method.delivery_tag)

def consume_login_notifications():
    while True:
        try:
            connection = pika.BlockingConnection(pika.ConnectionParameters(host=RABBITMQ_HOST))
            channel = connection.channel()
            channel.queue_declare(queue='login_notifications', durable=True)

            channel.basic_qos(prefetch_count=1)
            channel.basic_consume(queue='login_notifications', on_message_callback=callback)

            print("📡 Esperando notificaciones de inicio de sesión...")
            channel.start_consuming()
        except Exception as e:
            print(f"❌ Error al consumir notificaciones: {e}")
            time.sleep(5)  # Reintentar en 5 segundos

if __name__ == "__main__":
    consume_login_notifications()
