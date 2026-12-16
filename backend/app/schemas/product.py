from pydantic import BaseModel, ConfigDict, Field


class ProductRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    category: str
    description: str
    price: int = Field(ge=0)
    image: str | None = None
    delivery_type: str
    license_note: str
