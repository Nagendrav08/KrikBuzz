from getpass import getpass

from pydantic import EmailStr, TypeAdapter
from sqlalchemy import select

from app.database.connection import SessionLocal
from app.models.user import User
from app.core.security import hash_password


def create_admin():
    name = input("Admin name: ").strip()
    email = str(
        TypeAdapter(EmailStr).validate_python(
            input("Admin email: ").strip()
        )
    ).lower()

    password = getpass("Admin password: ")
    confirm_password = getpass("Confirm password: ")

    if not name or len(name) > 100:
        print("Invalid name.")
        return

    if not 8 <= len(password) <= 128:
        print("Password must contain 8 to 128 characters.")
        return

    if password != confirm_password:
        print("Passwords do not match.")
        return

    with SessionLocal() as db:
        existing_user = db.scalar(
            select(User).where(User.email == email)
        )

        if existing_user:
            print("Email already registered.")
            return

        admin = User(
            name=name,
            email=email,
            password_hash=hash_password(password),
            role="admin",
        )

        db.add(admin)
        db.commit()

        print("Admin account created successfully.")


if __name__ == "__main__":
    create_admin()
