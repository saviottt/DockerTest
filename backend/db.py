import pymysql
from pymysql.cursors import DictCursor
from config import Config


def get_connection(include_db: bool = True):
    params = {
        "host": Config.DB_HOST,
        "port": Config.DB_PORT,
        "user": Config.DB_USER,
        "password": Config.DB_PASSWORD,
        "charset": "utf8mb4",
        "cursorclass": DictCursor,
        "autocommit": False,
        "connect_timeout": 5,
    }
    if include_db:
        params["database"] = Config.DB_NAME
    return pymysql.connect(**params)
