
import csv

from fastapi.testclient import TestClient
from app.main import app


def test_login_api():
    with open(
        "private/initial_user_credentials.csv",
        newline="",
        encoding="utf-8-sig",
    ) as file:
        row = next(csv.DictReader(file))

    client = TestClient(app)

    response = client.post(
        "/api/v1/auth/login",
        json={
            "email": row["email"],
            "password": row["temporary_password"],
        },
    )

    print("\nHTTP status:", response.status_code)

    if response.status_code == 200:
        result = response.json()
        print("API login: SUCCESS")
        print("Token received:", bool(result.get("access_token")))
        print("Token type:", result.get("token_type"))
        print("Expiration:", result.get("expires_in"))
    else:
        print("API login: FAILED")
        print("Response:", response.json())


if __name__ == "__main__":
    test_login_api()
