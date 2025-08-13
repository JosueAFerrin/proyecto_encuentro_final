import pika
import os
from dotenv import load_dotenv

load_dotenv()

RABBITMQ_HOST = os.getenv("RABBITMQ_HOST", "rabbitmq")  # nombre del contenedor en docker-compose

def send_login_notification(username: str):
    try:
        connection = pika.BlockingConnection(pika.ConnectionParameters(host=RABBITMQ_HOST))
        channel = connection.channel()
        channel.queue_declare(queue='login_notifications', durable=True)

        message = f"🔔 Usuario '{username}' ha iniciado sesión"
        channel.basic_publish(
            exchange='',
            routing_key='login_notifications',
            body=message,
            properties=pika.BasicProperties(delivery_mode=2)  # make message persistent
        )
        connection.close()
    except Exception as e:
        print(f"❌ Error al enviar notificación a RabbitMQ: {e}")
