import mysql.connector
from config import Config
import os
from dotenv import load_dotenv

# Load .env file explicitly
load_dotenv(os.path.join(os.path.dirname(__file__), '.env'))

def init_db():
    print("Initializing Database...")
    
    # Reload config to get env vars
    host = os.environ.get('MYSQL_HOST') or 'localhost'
    user = os.environ.get('MYSQL_USER') or 'root'
    password = os.environ.get('MYSQL_PASSWORD') or ''
    db_name = os.environ.get('MYSQL_DB') or 'habit_builder'

    print(f"Connecting as {user}...")

    try:
        # Connect to MySQL Server (without specifying DB first to create it if needed)
        conn = mysql.connector.connect(
            host=host,
            user=user,
            password=password
        )
        cursor = conn.cursor()

        # Read schema
        with open(os.path.join(os.path.dirname(__file__), 'schema.sql'), 'r', encoding='utf-8') as f:
            schema = f.read()

        # Execute commands
        # Split by semicolon and filter empty statements
        queries = [q.strip() for q in schema.split(';') if q.strip()]
        
        for query in queries:
            try:
                cursor.execute(query)
            except Exception as err:
                print(f"Error executing statement: {err}")
                
        conn.commit()
        
        print("Database schema applied successfully!")
        
        conn.close()
    except Exception as e:
        print(f"Error initializing database: {e}")

if __name__ == '__main__':
    init_db()
