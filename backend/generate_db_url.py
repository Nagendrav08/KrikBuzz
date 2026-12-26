from getpass import getpass
from sqlalchemy.engine import URL

password = getpass("Enter your Supabase database password: ")

url = URL.create(
    drivername="postgresql+psycopg",
    username="postgres.nayotvvehqyvozsgusvu",
    password=password,
    host="aws-0-eu-west-1.pooler.supabase.com",
    port=5432,
    database="postgres",
    query={"sslmode": "require"},
)

print("\nCopy the following line into your .env file:\n")

print("DATABASE_URL=" + url.render_as_string(hide_password=False))