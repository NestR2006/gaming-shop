import requests
from bs4 import BeautifulSoup
from urllib.parse import urljoin
from motor.motor_asyncio import AsyncIOMotorClient
import asyncio
from backend.config import DB_LINK

keyboards_link = "https://www.logitechg.com/en-us/shop/c/gaming-keyboards"
headsets_link = "https://www.logitechg.com/en-us/shop/c/gaming-headsets-audio"
mats_link = "https://www.logitechg.com/en-us/shop/c/gaming-mousepads"
mices_link = "https://www.logitechg.com/en-us/shop/c/gaming-mice"

header = {
    "User-Agent" : "Mozilla/5.0"
}

client = AsyncIOMotorClient(DB_LINK)

db = client["shop"]

itemsCollection = db["items"]

products = []

def get_items(link, type):
    
    response = requests.get(url= link, headers=header)

    soup = BeautifulSoup(response.text, "html.parser")

    cards = soup.find_all(attrs={"aria-roledescription": "Product"})
    
    for card in cards:
        name_element = card.select_one("h2")
        if name_element:
            name = name_element.get_text(" ", strip=True)
        else:
            None

        subtitle_element = card.select_one("p")
        subtitle = (
            subtitle_element.get_text(" ", strip=True)
            if subtitle_element
            else None
        )

        description_element = card.select_one(".body-copy o-t")
        description = (
            description_element.get_text(" ", strip=True)
            if description_element
            else None
        )

        image_element = card.select_one("img")

        image_url = None

        if image_element:
            image_url = image_element.get("src")

            if image_url:
                image_url = urljoin(link, image_url)

        product_link = card.select_one("a")

        product_url = None

        if product_link:
            product_url = product_link.get("href")

            if product_url:
                product_url = urljoin(link, product_url)

        buy_link = card.select_one("a.tile-buy-btn")

        buy_url = None

        if buy_link:
            buy_url = buy_link.get("href")

            if buy_url:
                buy_url = urljoin(link, buy_url)

        price_link = card.select_one("span.text-14")
    
        if not price_link:
            discount_price_link = card.select_one("span.line-through")
            price = discount_price_link.get_text(" ", strip=True)
        else:
            price = price_link.get_text(" ", strip=True)
            price = price.removeprefix("$")
    
        product = {
            "name": name,
            "subtitle": subtitle,
            "description": description,
            "image": image_url,
            "url": product_url,
            "price" : price,
            "type" : type
        }

        products.append(product)


async def upload_products():
    for product in products:
        await itemsCollection.update_one(
            {
                "name": product["name"],
                "brand": "Logitech"
            },
            {
                "$set": {
                    "name": product["name"],
                    "subtitle": product["subtitle"],
                    "description": product["description"],
                    "image": product["image"],
                    "url": product["url"],
                    "price": product["price"],
                    "brand": "Logitech",
                    "type": product["type"]
                }
            },
            upsert=True
        )

def print_items():
    for product in products:
        print(product["name"])
        print(product["subtitle"])
        print(product["description"])
        print(product["image"])
        print(product["url"])
        print(product["price"])
        print("Logitech")
        print("\n////////////////////////////\n")

def start_function():
    print("Logitech parser.")
    get_items(keyboards_link, "keyboards") 
    get_items(headsets_link, "headsets") 
    get_items(mats_link, "mats")
    get_items(mices_link, "mices")
    
    asyncio.run(upload_products())
    products.clear()

if __name__ == "__main__":
    print("Logitech Parsers start!")
    start_function()
    print("Logitech Parsers finished!")