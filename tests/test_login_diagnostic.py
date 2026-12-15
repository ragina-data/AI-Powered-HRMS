
import csv

from fastapi import HTTPException

from app.db.session import SessionLocal
from app.schemas.auth import LoginRequest
from app.api.auth import login


def test_login():
    with open(
        "private/initial_user_credentials.csv",
        newline="",
        encoding="utf-8-sig",
    ) as file:
        row = next(csv.DictReader(file))

    db = SessionLocal()

    try:
        result = login(
            LoginRequest(
                email=row["email"],
                password=row["temporary_password"],
            ),
            db,
        )

        print("\nLogin function: SUCCESS")
        print("Token type:", result.token_type)
        print("Expiration:", result.expires_in, "seconds")

    except HTTPException as error:
        print("\nLogin function: FAILED")
        print("HTTP status:", error.status_code)
        print("Error:", error.detail)

    finally:
        db.close()


if __name__ == "__main__":
    test_login()
