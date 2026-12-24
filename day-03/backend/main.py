from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from hashlib import pbkdf2_hmac
import secrets
import hashlib

from models import OrderCreate, LoginRequest
from storage import OrderStorage


app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


storage = OrderStorage()
security = HTTPBearer()

# Hash passwords for the two practice users.
def hash_password(password):
    return pbkdf2_hmac(
        "sha256",
        password.encode(),
        b"day3-practice-salt",
        100000
    ).hex()


users = {
    "alice": hash_password("alice123"),
    "bob": hash_password("bob123"),
}

# Temporary token storage: token -> username
active_tokens = {}


@app.get("/")
def home():
    return {"message": "Welcome to Day 3 Order Management App!"}


@app.post("/login")
def login(data: LoginRequest):
    stored_hash = users.get(data.username)

    if not stored_hash:
        raise HTTPException(
            status_code=401,
            detail="Invalid username or password"
        )

    submitted_hash = hash_password(data.password)

    if not secrets.compare_digest(stored_hash, submitted_hash):
        raise HTTPException(
            status_code=401,
            detail="Invalid username or password"
        )

    token = secrets.token_urlsafe(32)
    active_tokens[token] = data.username

    return {
        "message": "Login successful",
        "access_token": token,
        "token_type": "bearer"
    }


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    token = credentials.credentials
    username = active_tokens.get(token)

    if not username:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token"
        )

    return username


@app.post("/orders", status_code=201)
def create_order(
    order: OrderCreate,
    current_user: str = Depends(get_current_user)
):
    saved_order = storage.add_order(order, current_user)

    return {
        "message": "Order created successfully!",
        "order": saved_order
    }


@app.get("/orders")
def list_orders(
    current_user: str = Depends(get_current_user)
):
    return {
        "orders": storage.get_orders(current_user)
    }