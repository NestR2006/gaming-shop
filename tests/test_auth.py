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
async def test_registration():
    async with AsyncClient(
        transport=ASGITransport(app=main.app),
        base_url="http://test"
    ) as client:
        response = await client.post("/auth/registration", json={
            "email" : "tester2@gmail.com",
            "password" : "testtest",
            "firstName" : "Tester",
            "lastName" : "Tester",
            "phoneNumber" : "11111111",
        })
    
    if(response.status_code != 200):
        data = response.json()
        print(data)
    
    assert response.status_code == 200 or response.status_code == 403

@pytest.mark.asyncio(loop_scope="session")
async def test_login():
    async with AsyncClient(
        transport=ASGITransport(app=main.app),
        base_url="http://test"
    ) as client:
        response = await client.post("/auth/login", json={
            "email" : "tester2@gmail.com",
            "password" : "testtest"
        })
    
    data = response.json()
    print(data)
    
    assert (response.status_code == 200 or response.status_code == 402 or response.status_code == 401)
    

@pytest.mark.asyncio(loop_scope="session")
async def test_check_status():
    async with AsyncClient(
        transport=ASGITransport(app=main.app),
        base_url="http://test"
    ) as client:
        login = await get_token(client)
        
        assert login.status_code == 200
        
        response = await client.get("/auth/check-login-status")

    
    assert response.status_code == 200