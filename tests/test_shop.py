import pytest
from httpx import AsyncClient, ASGITransport
from src.backend import main

async def get_token(client : AsyncClient):
    return await client.post(
        "/auth/login",
        json={
            "email": "tester2@gmail.com",
            "password": "testtest"
        }
    )

@pytest.mark.asyncio(loop_scope="session")
async def test_get_items():
    async with AsyncClient(
        transport=ASGITransport(app=main.app),
        base_url="http://test"
    ) as client:
        response = await client.get("/shop/items?type=every")
        data = response.json()
        
    assert response.status_code == 200 and len(data) > 0
    
@pytest.mark.asyncio(loop_scope="session")
async def test_make_order():
    async with AsyncClient(
        transport=ASGITransport(app=main.app),
        base_url="http://test"
    ) as client:
        response = await client.post("/shop/make-order", json={
            "items": 
                [
                    {"quantity": 1,
                    "itemName": "Test",
                    "imageLink": "TestLink",
                    "price": 314.15}
                ],
            "totalPrice": 314.15,
            "phone": "+42111111",
            "email": "test@gmail.com",
        })

    assert response.status_code == 200

@pytest.mark.asyncio(loop_scope="session")
async def test_save_cart():
    async with AsyncClient(
        transport=ASGITransport(app=main.app),
        base_url="http://test"
    ) as client:
        login = await get_token(client)
        assert login.status_code == 200
        
        response = await client.post("/shop/save-cart", json={
            "items": [{
                "quantity": 2,
                "itemName": "Test",
                "imageLink": "TestLink",
                "price": 314.15,
            }],
        })
    
    assert response.status_code == 200
    
@pytest.mark.asyncio(loop_scope="session")
async def test_get_cart():
    async with AsyncClient(
        transport=ASGITransport(app=main.app),
        base_url="http://test"
    ) as client:
        login = await get_token(client)
        assert login.status_code == 200
        
        response = await client.get("/shop/get-cart")
    
    assert response.status_code == 200
    
