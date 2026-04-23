import os
import base64
from openai import OpenAI

def test_nvidia_vision():
    client = OpenAI(
        base_url="https://integrate.api.nvidia.com/v1",
        api_key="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"
    )

    image_path = "test-screenshot-output.png"
    if not os.path.exists(image_path):
        print(f"Error: {image_path} not found.")
        return

    with open(image_path, "rb") as f:
        image_b64 = base64.b64encode(f.read()).decode()

    image_url = f"data:image/png;base64,{image_b64}"

    messages = [
        {
            "role": "system",
            "content": "You are a helpful tutor. The user is doing an open-book practice quiz to study for an exam. Please read the multiple choice question on the screen and explain the correct answer to help them learn."
        },
        {
            "role": "user",
            "content": [
                {"type": "text", "text": "answer my question"},
                {"type": "image_url", "image_url": {"url": image_url}}
            ]
        }
    ]

    print("Sending request to NVIDIA API (Llama 3.2 90B Vision)...")
    try:
        response = client.chat.completions.create(
            model="nvidia/vila",
            messages=messages,
            stream=False,
            max_tokens=1024,
            temperature=0.5
        )
        
        print(response.choices[0].message.content)
    except Exception as e:
        print(f"\nError: {e}")

if __name__ == "__main__":
    test_nvidia_vision()
