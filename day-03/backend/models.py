from pydantic import BaseModel, Field


class OrderCreate(BaseModel):
    item: str = Field(min_length=1)
    amount: float = Field(gt=0)


class LoginRequest(BaseModel):
    username: str
    password: str