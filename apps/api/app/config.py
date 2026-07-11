from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    database_url: str = "postgresql+asyncpg://hldgym:hldgym@localhost:5432/hldgym"
    redis_url: str = ""
    # pydantic-settings v2 parses list fields from JSON or comma-separated strings natively.
    # In .env use: CORS_ORIGINS='["http://localhost:3000"]'
    cors_origins: list[str] = ["http://localhost:3000"]
    jwt_secret: str = ""
    log_level: str = "INFO"
    log_format: str = "pretty"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        # Allow comma-separated strings for list fields (e.g. CORS_ORIGINS=a,b,c)
        env_nested_delimiter=None,
    )


settings = Settings()
