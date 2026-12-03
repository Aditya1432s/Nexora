
from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "Nexora API"
    environment: str = "development"
    sentry_dsn: str | None = None
    api_v1_prefix: str = "/api/v1"

    database_url: str
    secret_key: str = Field(min_length=32)
    access_token_expire_minutes: int = Field(
        default=30,
        gt=0,
        le=60
    )

    frontend_origins: list[str] = Field(
        default_factory=lambda: [
            "http://localhost:5173",
            "http://localhost:3000"
        ]
    )

    model_config = SettingsConfigDict(
        env_file=".env",
        extra="ignore"
    )


settings = Settings()
