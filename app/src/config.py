from typing import List
from urllib.parse import urlparse, urlunparse, parse_qs, urlencode

from pydantic_settings import BaseSettings, SettingsConfigDict


def _normalize_database_url(raw: str) -> tuple[str, dict]:
    """
    Railway hands out `postgresql://...` (+ often `?sslmode=require`).
    asyncpg needs `postgresql+asyncpg://...` and rejects the `sslmode` query arg;
    we strip it and return (url, connect_args) so callers can pass ssl via connect_args.
    """
    if raw.startswith("postgres://"):
        raw = raw.replace("postgres://", "postgresql://", 1)
    if raw.startswith("postgresql://"):
        raw = raw.replace("postgresql://", "postgresql+asyncpg://", 1)

    parsed = urlparse(raw)
    qs = parse_qs(parsed.query)
    connect_args: dict = {}

    sslmode = qs.pop("sslmode", [None])[0]
    if sslmode in ("require", "verify-full", "verify-ca"):
        connect_args["ssl"] = True

    new_query = urlencode({k: v[0] for k, v in qs.items()})
    cleaned = urlunparse(parsed._replace(query=new_query))
    return cleaned, connect_args


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    DATABASE_URL: str = "postgresql+asyncpg://localhost/aira_insider"
    CORS_ORIGINS: str = "http://localhost:5173,http://localhost:5174"
    SUPABASE_URL: str = ""
    SUPABASE_JWT_SECRET: str = ""

    @property
    def database_url(self) -> str:
        url, _ = _normalize_database_url(self.DATABASE_URL)
        return url

    @property
    def database_connect_args(self) -> dict:
        _, args = _normalize_database_url(self.DATABASE_URL)
        return args

    @property
    def cors_origins(self) -> List[str]:
        return [o.strip() for o in self.CORS_ORIGINS.split(",") if o.strip()]


settings = Settings()
