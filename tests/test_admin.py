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

async def create_mock_user(client: AsyncClient):
    return await client.post("/auth/registration", json={
        "email" : "tester@gmail.com",
        "password" : "testtest",
        "firstName" : "Tester",
        "lastName" : "Tester",
        "phoneNumber" : "11111111",
    })

@pytest.mark.asyncio(loop_scope="session")
async def test_users_list():
    async with AsyncClient(
        transport=ASGITransport(app=main.app),
        base_url="http://test"
    ) as client:
        login = await get_token(client)
        assert login.status_code == 200
        
        response = await client.get("/admin/users-list")
        
    assert response.status_code == 200
    
@pytest.mark.asyncio(loop_scope="session")
async def test_orders_list():
    async with AsyncClient(
        transport=ASGITransport(app=main.app),
        base_url="http://test"
    ) as client:
        login = await get_token(client)
        assert login.status_code == 200
        
        response = await client.get("/admin/orders-list")
        
    assert response.status_code == 200
    
@pytest.mark.asyncio(loop_scope="session")
async def test_change_order_status():
    async with AsyncClient(
        transport=ASGITransport(app=main.app),
        base_url="http://test"
    ) as client:
        login = await get_token(client)
        assert login.status_code == 200
        
        response = await client.post("/admin/change-order-status", json={
            "order_id": "111111",
            "new_status": "test"
        })
    
    assert response.status_code == 200
    
@pytest.mark.asyncio(loop_scope="session")
async def test_items_list():
    async with AsyncClient(
        transport=ASGITransport(app=main.app),
        base_url="http://test"
    ) as client:
        login = await get_token(client)
        assert login.status_code == 200
        
        response = await client.get("/admin/items-list")
        
    assert response.status_code == 200
    
@pytest.mark.asyncio(loop_scope="session")
async def test_change_item_info():
    async with AsyncClient(
        transport=ASGITransport(app=main.app),
        base_url="http://test"
    ) as client:
        login = await get_token(client)
        assert login.status_code == 200

        await client.post("/admin/add-new-item", json={
            "name" : "ItemToChange",
            "subtitle": "",
            "description": "Test",
            "price": "999",
            "url" : "",
            "image": "Link",
            "type": "test",
            "brand": "Test",
        })
        items = (await client.get("/admin/items-list")).json()["items"]
        item_id = [i for i in items if i["name"] == "ItemToChange"][0]["_id"]

        response = await client.post("/admin/change-item-info", json={
            "name" : "TestItem",
            "description": "Test",
            "price": "999",
            "imageLink": "Link",
            "type": "test",
            "id": item_id
        })

    assert response.status_code == 200


@pytest.mark.asyncio(loop_scope="session")
async def test_add_new_item():
    async with AsyncClient(
        transport=ASGITransport(app=main.app),
        base_url="http://test"
    ) as client:
        login = await get_token(client)
        assert login.status_code == 200
        
        response = await client.post("/admin/add-new-item", json={
            "name" : "TestItem",
            "subtitle": "",
            "description": "Test",
            "price": "999",
            "url" : "",
            "image": "Link",
            "type": "test",
            "brand": "Test",
        })
        
    assert response.status_code == 200

@pytest.mark.asyncio(loop_scope="session")
async def test_delete_item():
    async with AsyncClient(
        transport=ASGITransport(app=main.app),
        base_url="http://test"
    ) as client:
        login = await get_token(client)
        assert login.status_code == 200
        
        response = await client.post("/admin/delete-item", json={
            "item_name": "TestItem"
        })
    
    assert response.status_code == 200
    
# @pytest.mark.asyncio(loop_scope="session")
# async def test_parse_items():
#     async with AsyncClient(
#         transport=ASGITransport(app=main.app),
#         base_url="http://test"
#     ) as client:
#         login = await get_token(client)
#         assert login.status_code == 200
        
#         response = await client.post("/admin/parse-items")
    
#     assert response.status_code == 200
    
@pytest.mark.asyncio(loop_scope="session")
async def test_block_user():
    async with AsyncClient(
        transport=ASGITransport(app=main.app),
        base_url="http://test"
    ) as client:
        login = await get_token(client)
        assert login.status_code == 200
        
        user = await create_mock_user(client)
        if user.status_code != 200:
            data = user.json()
            print(data)
        
        response = await client.post("/admin/block-user", json={
            "email": "tester@gmail.com"
        })
    
    assert response.status_code == 200