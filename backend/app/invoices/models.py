from pydantic import BaseModel, validator
from typing import Optional
from datetime import datetime
from enum import Enum

class InvoiceStatus(str, Enum):
    draft = "draft"
    sent = "sent"
    paid = "paid"
    overdue = "overdue"

class InvoiceBase(BaseModel):
    entity_id: str
    invoice_number: str
    amount: float
    currency: str
    issue_date: datetime
    due_date: datetime
    status: InvoiceStatus
    
    @validator('amount')
    def amount_must_be_positive(cls, v):
        if v <= 0:
            raise ValueError('Amount must be a positive number')
        return v
    
    @validator('due_date')
    def due_date_must_be_after_issue_date(cls, v, values):
        if 'issue_date' in values and v <= values['issue_date']:
            raise ValueError('Due date must fall after issue date')
        return v

class InvoiceCreate(InvoiceBase):
    pass

class Invoice(InvoiceBase):
    id: str
    created_at: datetime
    
    class Config:
        orm_mode = True

class InvoiceUpdate(BaseModel):
    status: Optional[InvoiceStatus] = None