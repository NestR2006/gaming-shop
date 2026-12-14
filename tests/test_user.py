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
async def test_get_user_orders():
    async with AsyncClient(
        transport=ASGITransport(app=main.app),
        base_url="http://test"
    ) as client:
        login = await get_token(client)
        assert login.status_code == 200
        
        response = await client.get("/user/orders")
    
    assert response.status_code == 200
    

@pytest.mark.asyncio(loop_scope="session")
async def test_get_user_info():
    async with AsyncClient(
        transport=ASGITransport(app=main.app),
        base_url="http://test"
    ) as client:
        login = await get_token(client)
        assert login.status_code == 200
        response = await client.get("/user/info")
    
    assert response.status_code == 200

@pytest.mark.asyncio(loop_scope="session")
async def test_change_user_info():
    async with AsyncClient(
        transport=ASGITransport(app=main.app),
        base_url="http://test"
    ) as client:
        login = await get_token(client)
        
        assert login.status_code == 200
        
        response = await client.post("/user/change-info", json={
            "firstName" : "Tester",
            "lastName" : "Tester",
            "email" : "tester2@gmail.com",
            "phone": "111111",
            "zip": "",
            "country" : "Slovakia",
            "city" : "Kosice",
            "address" : ""
        })
    
    assert response.status_code == 200