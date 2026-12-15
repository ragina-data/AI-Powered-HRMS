import csv
import json

with open(
    "private/initial_user_credentials.csv",
    newline="",
    encoding="utf-8-sig",
) as file:
    row = next(csv.DictReader(file))

payload = {
    "email": row["email"],
    "password": row["temporary_password"],
}

with open(
    "private/swagger_login_payload.json",
    "w",
    encoding="utf-8",
) as file:
    json.dump(payload, file, indent=2)

print("Swagger login payload generated successfully.")
print("File: private/swagger_login_payload.json")