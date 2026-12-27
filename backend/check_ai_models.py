from google import genai
from app.core.config import settings

client = genai.Client(
    api_key=settings.GEMINI_API_KEY
)

print("Available AI models:\n")

for model in client.models.list():

    name = model.name or ""

    if "gemma" in name.lower() or "flash-lite" in name.lower():

        print(f"Model: {name}")

        print(
            "Supported actions:",
            model.supported_actions
        )

        print("-" * 60)
