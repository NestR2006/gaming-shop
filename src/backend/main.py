from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
import backend.routes.user
import backend.routes.auth
import backend.routes.admin
import backend.routes.shop
from pathlib import Path

app = FastAPI()

app.include_router(backend.routes.user.router)
app.include_router(backend.routes.auth.router)
app.include_router(backend.routes.admin.router)
app.include_router(backend.routes.shop.router)

BASE_DIR = Path(__file__).resolve().parents[2]
assets_dir = BASE_DIR / "src" / "frontend" / "dist" / "assets"

if assets_dir.is_dir():
    app.mount("/assets", StaticFiles(directory=str(assets_dir)), name="assets")


@app.get("/")
def root():
    return FileResponse(path="../src/frontend/dist/index.html")

@app.get("/{full_path:path}")
async def catch_all(full_path: str):
    return FileResponse(path="../src/frontend/dist/index.html")