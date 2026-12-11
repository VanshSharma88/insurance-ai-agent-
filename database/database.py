import sqlite3
from pathlib import Path

DB_PATH = Path("insurance.db")


def get_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = get_connection()
    cursor = conn.cursor()

    # Policies Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS policies(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        filename TEXT,
        pages INTEGER,
        chunks INTEGER,
        user_id TEXT,
        uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)

    # Claims Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS claims(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        claim TEXT,
        decision TEXT,
        confidence INTEGER,
        grounded BOOLEAN,
        reasoning TEXT,
        user_id TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)

    # Safe migrations — add user_id and approved_amount to existing tables if not present
    for table in ("policies", "claims"):
        try:
            cursor.execute(f"ALTER TABLE {table} ADD COLUMN user_id TEXT")
        except Exception:
            pass  # Column already exists — safe to ignore

    try:
        cursor.execute("ALTER TABLE claims ADD COLUMN approved_amount INTEGER DEFAULT 0")
    except Exception:
        pass  # Column already exists — safe to ignore

    conn.commit()
    conn.close()