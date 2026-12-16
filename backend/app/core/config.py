from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "Premium Digital Store"
    database_url: str = "sqlite:///./premium_store.db"

    admin_username: str = ""
    admin_password_hash: str = ""
    admin_session_secret: str = ""
    admin_cookie_secure: bool = False

    model_config = SettingsConfigDict(
        env_file=".env",
        extra="ignore",
        case_sensitive=False,
    )


settings = Settings()
