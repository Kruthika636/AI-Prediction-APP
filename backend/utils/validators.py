import re
from datetime import datetime


def is_valid_email(email):

    if not isinstance(email, str):
        return False

    email = email.strip()
    pattern = r'^[^@\s]+@[^@\s]+\.[^@\s]+$'

    return re.match(pattern, email) is not None


def is_valid_dob(dob):

    try:

        dob_date = datetime.strptime(
            dob,
            "%Y-%m-%d"
        )

        return dob_date <= datetime.today()

    except:
        return False