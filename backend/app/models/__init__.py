"""Database tables (architecture.md, "Data model"). No email, name or provider token is stored."""
import uuid
from datetime import date, datetime, timezone

from sqlalchemy import (
    Boolean, CheckConstraint, Date, DateTime, ForeignKey, Integer, SmallInteger, String, Text,
    UniqueConstraint,
)
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class Base(DeclarativeBase):
    pass


class User(Base):
    __tablename__ = "users"
    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
    last_seen_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
    identities: Mapped[list["Identity"]] = relationship(cascade="all, delete-orphan", passive_deletes=True)


class Identity(Base):
    __tablename__ = "identities"
    __table_args__ = (UniqueConstraint("provider", "subject_hash", name="uq_identity_provider_subject"),)
    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    provider: Mapped[str] = mapped_column(String(16))  # google | apple | email
    subject_hash: Mapped[str] = mapped_column(String(64))  # HMAC-SHA256 hex (personal data, pseudonymous)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class LevelProgress(Base):
    __tablename__ = "level_progress"
    __table_args__ = (CheckConstraint("best_stars BETWEEN 1 AND 3", name="ck_best_stars"),)
    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    level_id: Mapped[str] = mapped_column(String(8), primary_key=True)
    best_stars: Mapped[int] = mapped_column(SmallInteger)
    first_completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)


class UserFlags(Base):
    __tablename__ = "user_flags"
    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    tutorial_done: Mapped[bool] = mapped_column(Boolean, default=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)


class EmailCode(Base):
    __tablename__ = "email_codes"
    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    subject_hash: Mapped[str] = mapped_column(String(64), index=True)
    code_hash: Mapped[str] = mapped_column(String(64))
    attempts: Mapped[int] = mapped_column(SmallInteger, default=0)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), index=True)


class EventCount(Base):
    """Daily counts only: no user ID, no device ID, no IP (ADR-0008)."""
    __tablename__ = "event_counts"
    day: Mapped[date] = mapped_column(Date, primary_key=True)
    name: Mapped[str] = mapped_column(String(32), primary_key=True)
    level_id: Mapped[str] = mapped_column(String(8), primary_key=True, default="")  # "" when no level
    count: Mapped[int] = mapped_column(Integer, default=0)


class ClientError(Base):
    __tablename__ = "client_errors"
    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, index=True)
    app_version: Mapped[str] = mapped_column(String(32))
    platform: Mapped[str] = mapped_column(String(16))
    message: Mapped[str] = mapped_column(String(500))
    stack: Mapped[str] = mapped_column(Text)  # max 4 KB, checked by the API model
