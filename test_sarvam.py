from openai import OpenAI
import os

api_key = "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"

client = OpenAI(
  base_url = "https://integrate.api.nvidia.com/v1",
  api_key = api_key
)

prompt = "Analyze how the First and Fourth amendment might conflict or interact in the digital age regarding data privacy vs free speech."

completion = client.chat.completions.create(
  model="sarvamai/sarvam-m",
  messages=[{"role":"user","content":prompt}],
  temperature=0.5,
  top_p=1,
  max_tokens=16384,
  stream=True
)

print("--- Streaming response from sarvamai/sarvam-m ---")
for chunk in completion:
  if chunk.choices[0].delta.content is not None:
    print(chunk.choices[0].delta.content, end="")
print("\n--- End of response ---")
