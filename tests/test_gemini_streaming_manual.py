
from app.services.gemini_client import GeminiClient

client = GeminiClient()

try:
    print("Gemini streaming test started...\n")

    for chunk in client.generate_response_stream(
        prompt="Explain annual leave in three short sentences."
    ):
        print(chunk, end="", flush=True)

    print("\n\nStreaming test completed.")

finally:
    client.close()
