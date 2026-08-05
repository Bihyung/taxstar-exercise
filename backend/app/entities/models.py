from pydantic import BaseModel, validator
from typing import Optional
from datetime import datetime

class EntityBase(BaseModel):
    name: str
    trn: str  # Tax Registration Number
    
    @validator('name')
    def name_must_not_be_empty(cls, v):
        if not v or not v.strip():
            raise ValueError('Name must not be empty')
        return v.strip()

class EntityCreate(EntityBase):
    pass

class Entity(EntityBase):
    id: str
    created_at: datetime
    
    class Config:
        orm_mode = True

class EntityUpdate(BaseModel):
    name: Optional[str] = None
    trn: Optional[str] = None
    
    @validator('name')
    def name_must_not_be_empty(cls, v):
        if v is not None and (not v or not v.strip()):
            raise ValueError('Name must not be empty')
        return v.strip() if v else None