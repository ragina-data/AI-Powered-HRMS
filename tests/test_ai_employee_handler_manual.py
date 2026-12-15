from sqlalchemy.orm import Session

from app.db.session import SessionLocal
from app.models.user import User
from app.services.employee_service import get_employee_for_user


def main():
    db: Session = SessionLocal()

    try:
        current_user = (
            db.query(User)
            .filter(
                User.email == "employee010@example.com",
                User.is_active.is_(True),
            )
            .first()
        )

        if current_user is None:
            print("Test employee not found.")
            return

        print("Authenticated user:", current_user.email)
        print("Role:", [ur.role.role_name for ur in current_user.user_roles])

        # Test 1: Access own profile
        own_profile = get_employee_for_user(
            db=db,
            employee_id=current_user.employee_id,
            current_user=current_user,
        )

        print("\nOwn profile access: PASSED")
        print("Employee:", own_profile.employee_code)

        # Test 2: Attempt to access another employee's profile
        try:
            get_employee_for_user(
                db=db,
                employee_id=2,
                current_user=current_user,
            )

            print("Unauthorized profile access: FAILED")

        except Exception as exc:
            print("\nUnauthorized profile access: BLOCKED")
            print("Exception:", type(exc).__name__)
            print("Security test: PASSED")

    except Exception as exc:
        db.rollback()
        print("Security test failed:", type(exc).__name__, str(exc))

    finally:
        db.close()


if __name__ == "__main__":
    main()