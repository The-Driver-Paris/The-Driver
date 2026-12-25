import json
import os
import re
from datetime import date
from pathlib import Path
from google import genai

TOPICS_FILE = Path("topics_vtc.json")
OUT_DIR = Path("content/blog")

def slugify(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")[:60]

def generate_one(client: genai.Client, topic: str, lang: str, today: str) -> str:
    lang_label = "English" if lang == "en" else "Spanish"
    prompt = f"""
You are the founder of The Driver (thedriver.fr), a licensed VTC private chauffeur in Paris (CDG, ORY, BVA, Disneyland Paris, Paris hourly hire / mise à disposition, free child seats: infant carrier, baby seat, booster, Tesla Model Y & Mercedes Vito/Renault Trafic van, WhatsApp +33 6 34 30 12 92).
Write a helpful, SEO-friendly blog post in {lang_label} about: "{topic}".
Requirements:
- YAML frontmatter at top with title, date ({today}), lang ({lang}), description.
- Practical advice for families (child seats, luggage, arrival times, comparing transport options to Disneyland Paris, or hourly chauffeur hire in Paris).
- Include ONE short, realistic "Driver's Anecdote" section framed as a story from your VTC experience (e.g., CDG/ORY/BVA delay, stroller logistics, or Paris shopping/sightseeing by the hour).
- Natural CTA linking to https://thedriver.fr/ and WhatsApp (+33 6 34 30 12 92).
"""
    res = client.models.generate_content(model="gemini-2.5-flash", contents=prompt)
    return res.text.strip() + "\n"

def main():
    if not TOPICS_FILE.exists():
        return
    topics = json.loads(TOPICS_FILE.read_text(encoding="utf-8"))
    if not topics:
        return

    topic = topics.pop(0)
    today = date.today().isoformat()
    client = genai.Client(api_key=os.environ["GEMINI_API_KEY"])
    slug = slugify(topic)

    for lang in ("en", "es"):
        folder = OUT_DIR / lang
        folder.mkdir(parents=True, exist_ok=True)
        content = generate_one(client, topic, lang, today)
        (folder / f"{today}-{slug}.md").write_text(content, encoding="utf-8")

    # Réinjecte le sujet en fin de file pour garder un roulement continu
    topics.append(topic)
    TOPICS_FILE.write_text(json.dumps(topics, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

if __name__ == "__main__":
    main()
