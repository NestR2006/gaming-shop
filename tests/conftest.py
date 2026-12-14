import hashlib
import os
from pathlib import Path

import mongomock_motor
import motor.motor_asyncio
import pytest_asyncio

SRC = Path(__file__).resolve().parents[1] / "src"

os.environ["SECRET_KEY"] = "test-secret-key-that-is-long-enough-1234567890"
os.environ["DB_LINK"] = "mongodb://localhost:27017"
motor.motor_asyncio.AsyncIOMotorClient = mongomock_motor.AsyncMongoMockClient

(SRC / "frontend" / "dist" / "assets").mkdir(parents=True, exist_ok=True)
os.chdir(SRC)

from backend.database import client, usersCollection, itemsCollection

assert isinstance(client, mongomock_motor.AsyncMongoMockClient), "tests must not touch the real database"


@pytest_asyncio.fixture(scope="session", loop_scope="session", autouse=True)
async def seed_database():
    await usersCollection.insert_one({
        "firstName": "Tester",
        "lastName": "Tester",
        "email": "tester2@gmail.com",
        "phone": "11111111",
        "password": hashlib.sha256("testtest".encode()).hexdigest(),
        "zip": "",
        "country": "",
        "city": "",
        "address": "",
        "role": "admin",
        "blocked": False,
    })
    await itemsCollection.insert_many([
        {"name": "Seed mouse", "subtitle": "", "description": "", "image": "", "url": "https://example.com/1", "price": "50", "brand": "Corsair", "type": "mices"},
        {"name": "Seed keyboard", "subtitle": "", "description": "", "image": "", "url": "https://example.com/2", "price": "90", "brand": "Corsair", "type": "keyboards"},
    ])