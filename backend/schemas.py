from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, EmailStr, StringConstraints


class ContactRequest(BaseModel):
    model_config = ConfigDict(
        strict=True, extra="forbid", frozen=True, str_strip_whitespace=True
    )

    name: Annotated[str, StringConstraints(min_length=1, max_length=100)]
    email: EmailStr
    phone: Annotated[str, StringConstraints(pattern=r"^\+?[0-9 ]{9,20}$")] | None = None
    message: Annotated[str, StringConstraints(min_length=1, max_length=2000)]
    privacy_accepted: Literal[True]


class ContactResponse(BaseModel):
    id: int


class HealthResponse(BaseModel):
    status: Literal["ok"] = "ok"
