import asyncio
import re
import httpx
from motor.motor_asyncio import AsyncIOMotorClient
from backend.config import DB_LINK

BASE = "https://www.corsair.com"

client = AsyncIOMotorClient(DB_LINK)

db = client["shop"]

itemsCollection = db["items"]

CATEGORIES = {
    "keyboards": "keyboards",
    "headsets": "gaming-headsets",
    "mices": "gaming-mouse",
    "mats": "mousepads",
}


async def main():
    async with httpx.AsyncClient(headers={"User-Agent": "Mozilla/5.0"}, follow_redirects=True, timeout=15) as client:
        page = await client.get(f"{BASE}/us/en/c/keyboards")
        build_id = re.search(r'"buildId"\s*:\s*"([^"]+)"', page.text).group(1)

        for item_type, path in CATEGORIES.items():
            response = await client.get(
                f"{BASE}/_next/data/{build_id}/us/en/c/{path}.json",
                params={"url_path": path},
            )
            products = response.json()["pageProps"]["categoryData"]["products"]["items"]
            
            for product in products:
                if product["stock_status"] != "IN_STOCK":
                    continue

                url = f"{BASE}/us/en/p/{product['url_key']}"
                await itemsCollection.update_one(
                {
                    "name": product["name"],
                    "brand": "Corsair"
                },
                {
                    "$set": {
                        "name": product["name"],
                        "subtitle": "",
                        "description": product["description"],
                        "image": product["image"]["url"],
                        "url": "",
                        "price": product["price_range"]["minimum_price"]["final_price"]["value"],
                        "brand": "Corsair",
                        "type": item_type
                    }
                },
                upsert=True
            )

            await asyncio.sleep(1)

def start_function():
    print("Corsair parser.")
    asyncio.run(main())

if __name__ == "__main__":
    asyncio.run(main())