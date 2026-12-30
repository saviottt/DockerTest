"""Initialize the MySQL database and seed sample student records."""

from pathlib import Path
from db import get_connection


def main():
    schema_path = Path(__file__).resolve().parent.parent / "database" / "schema.sql"
    sql = schema_path.read_text(encoding="utf-8")

    statements = [stmt.strip() for stmt in sql.split(";") if stmt.strip()]

    conn = get_connection(include_db=False)
    try:
        with conn.cursor() as cursor:
            for statement in statements:
                cursor.execute(statement)
        conn.commit()
        print("Database initialized and sample students seeded successfully.")
    except Exception as exc:
        conn.rollback()
        print(f"Failed to initialize database: {exc}")
        raise
    finally:
        conn.close()


if __name__ == "__main__":
    main()
