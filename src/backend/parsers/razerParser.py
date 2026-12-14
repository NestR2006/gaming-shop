import requests
from bs4 import BeautifulSoup
from urllib.parse import urljoin
from motor.motor_asyncio import AsyncIOMotorClient
import asyncio
import time
from backend.config import DB_LINK

keyboards_links = ["https://www.razer.com/pc/gaming-keyboards/blackwidow-line",
       "https://www.razer.com/pc/gaming-keyboards/huntsman-line",
       "https://www.razer.com/pc/gaming-keyboards/reclusa-line",
       "https://www.razer.com/pc/gaming-keyboards/ornata-line",
       ]

headsets_links = ["https://www.razer.com/pc/gaming-headsets-and-audio/blackshark-line",
                 "https://www.razer.com/pc/gaming-headsets-and-audio/barracuda-line",
                 "https://www.razer.com/pc/gaming-headsets-and-audio/kraken-line",
                 "https://www.razer.com/pc/gaming-headsets-and-audio/kraken-kitty-line"]

mats_links = ["https://www.razer.com/pc/gaming-mouse-mats/atlas-line",
             "https://www.razer.com/pc/gaming-mouse-mats/goliathus-line",
             "https://www.razer.com/pc/gaming-mouse-mats/firefly-line",
             "https://www.razer.com/pc/gaming-mouse-mats/strider-line",
             "https://www.razer.com/pc/gaming-mouse-mats/gigantus-line",
             ]

mices_links = ["https://www.razer.com/pc/gaming-mice/cobra-line",
              "https://www.razer.com/pc/gaming-mice/deathadder-line",
              "https://www.razer.com/pc/gaming-mice/viper-line",
              "https://www.razer.com/pc/gaming-mice/naga-line",
              "https://www.razer.com/pc/gaming-mice/basilisk-line",
              "https://www.razer.com/productivity/pro-click-line"]

client = AsyncIOMotorClient(DB_LINK)

db = client["shop"]

itemsCollection = db["items"]

headers = {
    "User-Agent": "Mozilla/5.0"
}


def get_price(URL: str):
    if not URL:
        price = "Coming soon"
        print(price, "\n")
        return(price);
    
    response = requests.get(URL, headers=headers)
    
    soup = BeautifulSoup(response.text, "html.parser")
    
    price_element = soup.select_one("div.final-price")
    if price_element:
        price = price_element.get_text(" ", strip=True) if price_element else None   
        price = price.removeprefix("Product price: US$")
        price = price.removesuffix(" Out of stock")
            
        return(price)
    else:
        return None

products = []

def get_items(link, type):
    
    response = requests.get(link, headers=headers)
    soup = BeautifulSoup(response.text, "html.parser")
    cards = soup.select("section.tile")    
    
    for card in cards:

        name_element = card.select_one(".heading o-t")
        if name_element:
            name = name_element.get_text(" ", strip=True)
        else:
            None

        subtitle_element = card.select_one(".subhead o-t")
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

        image_element = card.select_one(".tile-img img")

        image_url = None

        if image_element:
            image_url = image_element.get("src")

            if image_url:
                image_url = urljoin(link, image_url)
            

        product_link = card.select_one("a.tile-learn-btn")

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

        price = get_price(buy_url)
    
        product = {
            "name": name,
            "subtitle": subtitle,
            "description": description,
            "image": image_url,
            "url": product_url,
            "price" : price,
            "type" : type,
        }

        products.append(product)
        time.sleep(0.5)


async def upload_products():
    for product in products:
        await itemsCollection.update_one(
            {
                "name": product["name"],
                "brand": "Razer"
            },
            {
                "$set": {
                    "name": product["name"],
                    "subtitle": product["subtitle"],
                    "description": product["description"],
                    "image": product["image"],
                    "url": product["url"],
                    "price": product["price"],
                    "brand": "Razer",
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
        print("Razer")
        print("\n////////////////////////////\n")

def start_function():
    print("Razer parser.")
    for link in keyboards_links:
        get_items(link, "keyboards")
    
    for link in headsets_links:
        get_items(link, "headsets")

    for link in mices_links:
        get_items(link, "mices")

    for link in mats_links:
        get_items(link, "mats")
        
    asyncio.run(upload_products())

if __name__ == "__main__":
    print("Razer Parsers start!")
    start_function()
    print("Razer Parsers finished!")