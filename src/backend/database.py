import os
from motor.motor_asyncio import AsyncIOMotorClient
from backend.config import DB_LINK

url = DB_LINK

client = AsyncIOMotorClient(host=url)

db = client["shop"]

usersCollection = db["users"]
ordersCollection = db["orders"]
cartsCollection = db["carts"]
itemsCollection = db["items"]