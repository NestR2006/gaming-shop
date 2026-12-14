from authx import AuthX, AuthXConfig
import dotenv
import os
from pathlib import Path
from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parent / ".env")

DB_LINK = os.getenv("DB_LINK")

config = AuthXConfig(
    JWT_SECRET_KEY= os.getenv("SECRET_KEY"),
    JWT_TOKEN_LOCATION=["cookies"],
    JWT_ACCESS_COOKIE_NAME="userJWT",
    JWT_COOKIE_CSRF_PROTECT=False
)

auth = AuthX(config=config)