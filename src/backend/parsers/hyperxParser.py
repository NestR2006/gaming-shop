import requests
from bs4 import BeautifulSoup
from urllib.parse import urljoin
from motor.motor_asyncio import AsyncIOMotorClient
import asyncio
import time
from backend.config import DB_LINK

keyboards_link = "https://hyperx.com/collections/gaming-keyboards"
headsets_link = "https://hyperx.com/collections/gaming-headsets"
mices_link = "https://hyperx.com/collections/gaming-mice"

client = AsyncIOMotorClient(DB_LINK)

db = client["shop"]

itemsCollection = db["items"]

header = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.9",
    "Connection": "keep-alive"
}

products = []

def get_items(link, type):
    response = requests.get(link, headers=header)
    print(response.status_code)
    print(response.text[:300])
    
    soup = BeautifulSoup(response.text, "html.parser")
    
    cards = soup.select(".card-product")
    
    for card in cards:
        image_element = card.find_next(name="img")
    
        if image_element:
            image_url = image_element.get("data-srcset")
            
            buf = ""
            
            if image_url:
                image_url = urljoin(link, image_url)
                for char in image_url:
                    if(char != ',' and char != ' '):
                        buf += char
                    else:
                        break
                image_url = buf
            
            
        name_element = card.find_next(name="a")
        if name_element:
            name = name_element.get("title")
    
        buy_link = name_element.get("href")
        buy_link = "https://hyperx.com/" + str(buy_link) + "?loc=US"
        
        response = requests.get(buy_link, headers=header)
        sub_soup = BeautifulSoup(response.text, "html.parser")
    
        price_element = sub_soup.select_one(".price-item")
        if price_element:
            price = price_element.get_text(" ", strip=True)
            price = price.removeprefix("$")
        else:
            price = "0"
        
        product = {
            "name": name,
            "subtitle": None,
            "description": None,
            "image": image_url,
            "url": buy_link,
            "price" : price,
            "type" : type
        }
        products.append(product)
        
        time.sleep(10)

async def upload_products():
    for product in products:
        await itemsCollection.update_one(
            {
                "name": product["name"],
                "brand": "HyperX"
            },
            {
                "$set": {
                    "name": product["name"],
                    "subtitle": product["subtitle"],
                    "description": product["description"],
                    "image": product["image"],
                    "url": product["url"],
                    "price": product["price"],
                    "brand": "HyperX",
                    "type": product["type"]
                }
            },
            upsert=True
        )

def start_function():
    print("HyperX parser.")
    get_items(keyboards_link, "keyboards") 
    get_items(headsets_link, "headsets")    
    get_items(mices_link, "mices")
    
    asyncio.run(upload_products())

if __name__ == "__main__":
    print("HyperX Parsers start!")
    start_function()
    print("HyperX Parsers finished!")