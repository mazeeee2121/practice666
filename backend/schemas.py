from pydantic import BaseModel, Field


class ApplicationItemInput(BaseModel):
    service_id: str
    quantity: int = Field(default=1, ge=1, le=10)


class ApplicationCreate(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    phone: str = Field(min_length=5, max_length=30)
    email: str = ''
    visit_date: str
    visit_time: str
    comment: str = ''
    items: list[ApplicationItemInput] = Field(min_length=1)


class StatusUpdate(BaseModel):
    status: str
