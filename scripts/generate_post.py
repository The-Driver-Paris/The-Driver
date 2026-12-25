import json
import os
import re
from datetime import date
from pathlib import Path
from google import genai

TOPICS_FILE = Path("topics.json")
POSTS_DIR = Path("posts")  # Remplacez par votre dossier d'articles (ex: _posts ou src/content/blog)

def slugify(text: str) -> str:
    text = text.lower()
    text = re.sub(r"[^a-z0-9]+", "-", text)
    return text.strip("-")[:60]

def main():
    if not TOPICS_FILE.exists():
        print("Aucun fichier topics.json trouvé.")
        return

    topics = json.loads(TOPICS_FILE.read_text(encoding="utf-8"))
    if not topics:
        print("Plus aucun sujet en attente.")
        return

    topic = topics.pop(0)
    client = genai.Client(api_key=os.environ["GEMINI_API_KEY"])

    prompt = f"""
Rédige un article de blog complet, clair et naturel en français sur le sujet suivant : "{topic}".
Format attendu : Markdown avec un en-tête YAML (title, date, description) au tout début :
---
title: "Titre accrocheur"
date: "{date.today().isoformat()}"
description: "Résumé en une phrase"
---

Utilise des sous-titres (##), des paragraphes courts et des listes si pertinent.
"""
    response = client.models.generate_content(
        model="gemini-2.5-flash",
        contents=prompt,
    )

    POSTS_DIR.mkdir(parents=True, exist_ok=True)
    filename = f"{date.today().isoformat()}-{slugify(topic)}.md"
    output_path = POSTS_DIR / filename
    output_path.write_text(response.text.strip() + "\n", encoding="utf-8")

    # Retire le sujet traité pour éviter les doublons
    TOPICS_FILE.write_text(json.dumps(topics, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Article créé : {output_path}")

if __name__ == "__main__":
    main()
