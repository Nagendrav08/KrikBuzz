import json

from google import genai
from google.genai import types

from app.core.config import settings


client = genai.Client(
    api_key=settings.GEMINI_API_KEY
)


MODELS = [
    "gemma-4-26b-a4b-it",
    "gemma-4-31b-it",
    "gemini-3.1-flash-lite",
]


def test_plain_text(model):

    try:

        response = client.models.generate_content(
            model=model,
            contents=(
                "Generate one short cricket commentary "
                "sentence using only these facts: "
                "Batter: Virat Kohli. "
                "Bowler: Mitchell Starc. "
                "Runs: 4. Wicket: False."
            ),
        )

        if not response.text:
            raise ValueError("Empty response")

        print("Plain text: PASS")
        print("Response:", response.text)

    except Exception as exc:

        print("Plain text: FAIL")
        print("Error:", exc)


def test_structured_json(model):

    try:

        response = client.models.generate_content(
            model=model,
            contents="Classify this message: Great batting today!",
            config=types.GenerateContentConfig(
                temperature=0,
                response_mime_type="application/json",
                response_schema={
                    "type": "OBJECT",
                    "properties": {
                        "approved": {
                            "type": "BOOLEAN"
                        },
                        "reason": {
                            "type": "STRING"
                        },
                    },
                    "required": [
                        "approved",
                        "reason",
                    ],
                },
            ),
        )

        result = json.loads(response.text)

        if result.get("approved") is not True:
            raise ValueError("Unexpected classification")

        if not isinstance(result.get("reason"), str):
            raise ValueError("Invalid reason")

        print("Structured JSON: PASS")
        print("Response:", result)

    except Exception as exc:

        print("Structured JSON: FAIL")
        print("Error:", exc)

def test_system_instruction(model):

    try:

        response = client.models.generate_content(
            model=model,
            contents="Hello",
            config=types.GenerateContentConfig(
                system_instruction=(
                    "Respond with only the word OK."
                ),
                temperature=0,
            ),
        )

        if (response.text or "").strip() != "OK":
            raise ValueError("Unexpected response")

        print("System instruction: PASS")
        print("Response:", response.text)

    except Exception as exc:

        print("System instruction: FAIL")
        print("Error:", exc)


for model in MODELS:

    print("\n" + "=" * 60)
    print("Testing:", model)
    print("=" * 60)

    test_plain_text(model)
    print()

    test_structured_json(model)
    print()

    test_system_instruction(model)


print("\nAll model compatibility tests completed.")
