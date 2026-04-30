"""JWT verification + authorization dependencies for FastAPI.

Supports BOTH Supabase signing modes:
- Legacy HS256 (shared secret in SUPABASE_JWT_SECRET)
- New asymmetric ES256/RS256 (public keys auto-fetched from SUPABASE_URL/auth/v1/.well-known/jwks.json)

We try the asymmetric path first; if no SUPABASE_URL is set or the JWKS lookup fails
and SUPABASE_JWT_SECRET is configured, we fall back to HS256.
"""
from typing import Optional
from uuid import UUID

import jwt
from fastapi import Depends, Header, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from .config import settings
from .db import get_session
from .models import Member, MemberRole

ALLOWED_EMAIL_DOMAIN = "capillarytech.com"
BOOTSTRAP_ADMIN_EMAILS = {"manjari.bhargava@capillarytech.com"}


# Cached JWKS client — created lazily to avoid network call at import
_jwks_client: Optional[jwt.PyJWKClient] = None


def _get_jwks_client() -> Optional[jwt.PyJWKClient]:
    global _jwks_client
    if _jwks_client is not None:
        return _jwks_client
    if not settings.SUPABASE_URL:
        return None
    jwks_url = f"{settings.SUPABASE_URL.rstrip('/')}/auth/v1/.well-known/jwks.json"
    _jwks_client = jwt.PyJWKClient(jwks_url, cache_keys=True)
    return _jwks_client


def decode_supabase_jwt(token: str) -> dict:
    """Verify a Supabase-issued JWT and return the claims.

    Tries asymmetric (ES256/RS256) verification via JWKS first, falls back to HS256
    using SUPABASE_JWT_SECRET if the project still uses the legacy shared secret.
    """
    last_error: Optional[Exception] = None

    # Path 1: asymmetric (modern Supabase — ECC P-256 / RSA)
    client = _get_jwks_client()
    if client is not None:
        try:
            signing_key = client.get_signing_key_from_jwt(token)
            return jwt.decode(
                token,
                signing_key.key,
                algorithms=["ES256", "RS256"],
                audience="authenticated",
            )
        except jwt.ExpiredSignatureError:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Token expired")
        except (jwt.InvalidTokenError, jwt.PyJWKClientError) as e:
            last_error = e
            # fall through to HS256 attempt — token may be from legacy key still in rotation

    # Path 2: legacy HS256 (older Supabase or token issued before key rotation)
    if settings.SUPABASE_JWT_SECRET:
        try:
            return jwt.decode(
                token,
                settings.SUPABASE_JWT_SECRET,
                algorithms=["HS256"],
                audience="authenticated",
            )
        except jwt.ExpiredSignatureError:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Token expired")
        except jwt.InvalidTokenError as e:
            last_error = e

    if last_error is None:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="No Supabase JWT verification configured (set SUPABASE_URL or SUPABASE_JWT_SECRET).",
        )
    raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=f"Invalid token: {last_error}")


def get_current_claims(authorization: Optional[str] = Header(default=None)) -> dict:
    """FastAPI dependency: extract + verify JWT from Authorization header. 401 on missing/invalid."""
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing Authorization header (expected 'Bearer <token>').",
            headers={"WWW-Authenticate": "Bearer"},
        )
    token = authorization.split(" ", 1)[1].strip()
    return decode_supabase_jwt(token)


async def get_current_member(
    claims: dict = Depends(get_current_claims),
    session: AsyncSession = Depends(get_session),
) -> Member:
    """Look up the members row matching the JWT's sub claim. 404 if no row (signup needed)."""
    sub = claims.get("sub")
    if not sub:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Token missing sub claim")
    try:
        auth_user_id = UUID(sub)
    except ValueError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid sub claim")

    result = await session.execute(select(Member).where(Member.auth_user_id == auth_user_id))
    member = result.scalars().unique().first()
    if not member:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No member row for this auth user. Call POST /members/signup.",
        )
    return member


async def require_active_member(member: Member = Depends(get_current_member)) -> Member:
    if member.status != "active":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"Member status is '{member.status}', not active.",
        )
    return member


async def require_admin(member: Member = Depends(require_active_member)) -> Member:
    if member.role != MemberRole.admin:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Admin only.")
    return member
