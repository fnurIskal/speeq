"""
OpenRussian dictionary → Echoo category JSON files
Downloads nouns/adjectives/verbs/others CSVs, categorizes by English meaning,
and outputs JSON files for each category in the Echoo word format.
"""

import csv
import json
import os
import re
import urllib.request
from collections import defaultdict

BASE_URL = "https://raw.githubusercontent.com/Badestrand/russian-dictionary/master/"
CSV_FILES = ["nouns.csv", "adjectives.csv", "verbs.csv", "others.csv"]
OUTPUT_DIR = os.path.join("speeq", "src", "data")

# ── Category keyword lists ──────────────────────────────────────────────────

CATEGORIES = {
    "sports": [
        "sport", "football", "soccer", "hockey", "basketball", "tennis",
        "swimming", "swim", "running", "run", "jump", "ball", "athlete",
        "champion", "race", "game", "team", "goal", "match", "player",
        "tournament", "gym", "fitness", "boxing", "wrestling", "skating",
        "skiing", "cycling", "compete", "competition", "coach", "training",
        "stadium", "olympic", "medal", "victory", "defeat", "score",
        "referee", "fan", "volleyball", "gymnastics", "martial", "fight",
        "boxer", "wrestler", "skater", "swimmer", "runner", "striker",
        "goalkeeper", "court", "field", "track", "pool", "ring", "rink",
        "weight lifting", "throw", "catch", "kick", "hit", "racket",
        "net", "puck", "golf", "cricket", "rugby", "handball", "badminton",
        "archery", "rowing", "sailing", "diving", "climbing", "fencing",
        "judo", "karate", "taekwondo", "triathlon", "marathon", "sprint",
        "relay", "hurdle", "javelin", "discus", "shot put", "pole vault",
        "chess", "checkers", "darts", "billiards", "snooker", "shooting",
        "equestrian", "horse riding", "surf", "snowboard", "ski jump",
        "biathlon", "bobsled", "luge", "curling", "fencing",
    ],
    "music": [
        "music", "song", "sing", "melody", "rhythm", "note", "instrument",
        "guitar", "piano", "violin", "orchestra", "concert", "choir",
        "opera", "jazz", "rock", "band", "composer", "conductor", "beat",
        "sound", "listen", "voice", "vocal", "drum", "bass", "harmonic",
        "tune", "lyric", "verse", "chorus", "album", "record", "studio",
        "performance", "musician", "singer", "trumpet", "flute", "cello",
        "harp", "keyboard", "synthesizer", "microphone", "amplifier",
        "speaker", "headphone", "radio", "playlist", "dance", "ballet",
        "waltz", "tango", "folk", "classical", "pop", "rap", "hip-hop",
        "saxophone", "clarinet", "oboe", "trombone", "accordion",
        "serenade", "symphony", "sonata", "quartet", "solo", "duet",
        "tempo", "pitch", "timbre", "octave", "chord", "scale",
        "music hall", "philharmonic", "recital", "aria",
    ],
    "art": [
        "art", "paint", "draw", "picture", "sculpture", "museum", "gallery",
        "artist", "brush", "color", "canvas", "exhibition", "portrait",
        "landscape", "sketch", "design", "craft", "masterpiece", "statue",
        "carving", "engraving", "photograph", "photo", "image", "abstract",
        "aesthetic", "beautiful", "decoration", "ornament", "pattern",
        "fresco", "mosaic", "ceramic", "pottery", "jewel", "jewelry",
        "architect", "architecture", "monument", "theater", "theatre",
        "drama", "play", "actor", "actress", "film", "movie", "cinema",
        "director", "script", "scene", "stage", "costume", "literature",
        "poem", "poet", "novel", "story", "writer", "author", "book",
        "calligraphy", "illustration", "graphic", "puppet", "circus",
        "ballet", "mime", "opera", "libretto", "screenplay", "narrative",
        "fiction", "prose", "essay", "critic", "aesthetics", "style",
        "exhibition hall", "art work", "renaissance", "baroque",
    ],
    "technology": [
        "computer", "internet", "phone", "device", "program", "software",
        "code", "data", "digital", "technology", "machine", "robot",
        "system", "network", "server", "app", "screen", "battery",
        "electronic", "electric", "engine", "mechanism", "technical",
        "science", "experiment", "laboratory", "research", "invention",
        "innovation", "artificial", "intelligence", "algorithm", "database",
        "hardware", "processor", "memory", "storage", "cloud", "satellite",
        "signal", "frequency", "wave", "laser", "radiation", "nuclear",
        "chemistry", "physics", "mathematics", "formula", "calculation",
        "measurement", "equipment", "factory", "production", "industrial",
        "manufacture", "engineer", "cable", "wire", "circuit", "chip",
        "sensor", "camera", "television", "video", "audio", "printer",
        "scanner", "keyboard", "mouse", "monitor", "tablet", "smartphone",
        "telescope", "microscope", "reactor", "turbine", "generator",
        "transformer", "antenna", "radar", "sonar", "cybernetics",
        "nanotechnology", "biotechnology", "genetics", "molecule", "atom",
        "electron", "proton", "neutron", "quantum", "polymer", "alloy",
        "mechanism", "automation", "robotics", "drone", "spacecraft",
    ],
    "travel": [
        "travel", "trip", "journey", "hotel", "airport", "flight",
        "passport", "visa", "tourist", "destination", "map", "ticket",
        "train", "bus", "car", "boat", "ship", "road", "city", "country",
        "border", "luggage", "suitcase", "bag", "pack", "tourism", "tour",
        "guide", "adventure", "explore", "discover", "vacation", "holiday",
        "resort", "beach", "mountain", "forest", "river", "lake", "sea",
        "ocean", "island", "continent", "capital", "foreign",
        "international", "airline", "station", "port", "harbor",
        "customs", "immigration", "currency", "exchange",
        "sightseeing", "souvenir", "hostel", "accommodation",
        "reservation", "booking", "taxi", "subway", "metro", "ferry",
        "cruise", "itinerary", "excursion", "landmark", "attraction",
        "passport control", "departure", "arrival", "terminal",
        "backpack", "compass", "navigation", "route", "highway",
        "motorway", "bridge", "tunnel", "canyon", "valley", "glacier",
        "waterfall", "cave", "desert", "jungle", "tundra",
    ],
    "food": [
        "food", "eat", "drink", "cook", "meal", "breakfast", "lunch",
        "dinner", "restaurant", "kitchen", "ingredient", "recipe", "taste",
        "meat", "fish", "bread", "vegetable", "fruit", "soup", "salad",
        "coffee", "tea", "wine", "beer", "water", "juice", "milk",
        "cheese", "butter", "egg", "rice", "pasta", "noodle", "potato",
        "tomato", "onion", "garlic", "pepper", "salt", "sugar", "sweet",
        "sour", "bitter", "spicy", "flavor", "aroma", "bake", "fry",
        "boil", "grill", "roast", "steam", "chop", "slice", "appetizer",
        "dessert", "cake", "pie", "cookie", "candy", "chocolate",
        "ice cream", "snack", "sandwich", "burger", "pizza",
        "chicken", "beef", "pork", "lamb", "shrimp", "salmon", "tuna",
        "oyster", "mushroom", "carrot", "spinach", "lettuce", "cucumber",
        "berry", "apple", "orange", "banana", "grape", "strawberry",
        "vodka", "whiskey", "cocktail", "sauce", "dressing", "marinade",
        "spice", "herb", "cuisine", "menu", "waiter", "chef", "bakery",
        "grocery", "market", "supermarket", "cafe", "canteen", "buffet",
        "broth", "stew", "casserole", "porridge", "cereal", "yogurt",
        "cream", "whipped", "jam", "honey", "syrup", "vinegar",
        "sausage", "ham", "bacon", "steak", "fillet", "dumpling",
        "pancake", "waffle", "muffin", "biscuit", "cracker", "pretzel",
    ],
    "nature": [
        "nature", "tree", "forest", "flower", "plant", "grass", "leaf",
        "root", "branch", "bark", "seed", "pollen", "blossom", "bloom",
        "animal", "bird", "fish", "insect", "reptile", "mammal",
        "wolf", "bear", "fox", "deer", "rabbit", "squirrel", "mouse",
        "eagle", "owl", "sparrow", "dove", "crow", "swan", "duck",
        "frog", "snake", "lizard", "turtle", "butterfly", "bee",
        "ant", "beetle", "fly", "mosquito", "spider", "worm",
        "river", "lake", "sea", "ocean", "pond", "stream", "waterfall",
        "mountain", "hill", "valley", "plain", "desert", "jungle",
        "tundra", "swamp", "marsh", "cliff", "rock", "stone", "sand",
        "soil", "mud", "clay", "mineral", "crystal",
        "weather", "rain", "snow", "wind", "storm", "thunder",
        "lightning", "cloud", "fog", "mist", "frost", "ice",
        "sun", "moon", "star", "sky", "air", "earth", "fire", "water",
        "season", "spring", "summer", "autumn", "fall", "winter",
        "sunrise", "sunset", "dawn", "dusk", "twilight",
        "ecosystem", "habitat", "species", "evolution", "biodiversity",
    ],
    "health": [
        "health", "medicine", "doctor", "hospital", "patient", "disease",
        "illness", "sickness", "symptom", "diagnosis", "treatment",
        "therapy", "surgery", "operation", "recovery", "cure",
        "drug", "pill", "tablet", "injection", "vaccine", "antibody",
        "virus", "bacteria", "infection", "inflammation", "pain",
        "fever", "cough", "headache", "allergy", "asthma",
        "heart", "lung", "liver", "kidney", "brain", "stomach",
        "bone", "muscle", "blood", "skin", "nerve", "spine",
        "dental", "tooth", "eye", "ear", "nose", "throat",
        "nutrition", "diet", "vitamin", "mineral", "protein", "calorie",
        "exercise", "yoga", "meditation", "relaxation", "stress",
        "mental health", "psychology", "psychiatry", "anxiety",
        "pharmacy", "clinic", "nurse", "surgeon", "physician",
        "emergency", "ambulance", "first aid", "bandage", "wound",
    ],
}

# ── Phonetics helpers ───────────────────────────────────────────────────────

VOWELS_RU = "аеёиоуыэюя"

CHAR_MAP = {
    "а": "a", "б": "b", "в": "v", "г": "g", "д": "d",
    "е": "ye", "ё": "yo", "ж": "zh", "з": "z", "и": "ee",
    "й": "y", "к": "k", "л": "l", "м": "m", "н": "n",
    "о": "o", "п": "p", "р": "r", "с": "s", "т": "t",
    "у": "oo", "ф": "f", "х": "kh", "ц": "ts", "ч": "ch",
    "ш": "sh", "щ": "shch", "ъ": "", "ы": "ih", "ь": "",
    "э": "e", "ю": "yu", "я": "ya",
}

UNSTRESSED_MAP = {
    "а": "a", "е": "i", "ё": "yo", "и": "i", "о": "a",
    "у": "u", "ы": "y", "э": "e", "ю": "yu", "я": "ya",
}

STRESSED_MAP = {
    "а": "a", "е": "ye", "ё": "yo", "и": "ee", "о": "o",
    "у": "oo", "ы": "ih", "э": "e", "ю": "yu", "я": "ya",
}


def get_stressed_vowel_rank(accented: str) -> int:
    """Return 0-based index of stressed vowel among all vowels in the word."""
    rank = 0
    for i, ch in enumerate(accented):
        if ch.lower() in VOWELS_RU:
            if i + 1 < len(accented) and accented[i + 1] == "'":
                return rank
            rank += 1
    return 0  # default: first vowel


def syllabify(bare: str):
    """Return list of (syllable_string, vowel_rank) pairs."""
    bare_lo = bare.lower()
    vowel_positions = [i for i, c in enumerate(bare_lo) if c in VOWELS_RU]

    if not vowel_positions:
        return [(bare, -1)]

    syllables = []
    prev_end = 0
    for vi, vpos in enumerate(vowel_positions):
        if vi < len(vowel_positions) - 1:
            next_vpos = vowel_positions[vi + 1]
            gap = next_vpos - vpos - 1  # consonants between this and next vowel
            if gap == 0:
                syl_end = vpos + 1
            elif gap == 1:
                syl_end = vpos + 1  # lone consonant goes with next syllable
            else:
                syl_end = vpos + 1 + (gap // 2)
        else:
            syl_end = len(bare)

        syllables.append((bare[prev_end:syl_end], vi))
        prev_end = syl_end

    return syllables


def convert_syllable(syl: str, is_stressed: bool) -> str:
    """Convert a Russian syllable string to English phonetic characters."""
    result = ""
    syl_lo = syl.lower()
    for ch in syl_lo:
        if ch in VOWELS_RU:
            result += STRESSED_MAP[ch] if is_stressed else UNSTRESSED_MAP[ch]
        else:
            result += CHAR_MAP.get(ch, ch)
    return result


def russian_to_phonetic(bare: str, accented: str) -> str:
    """Build the phonetic string like 'fut-BOL' for a Russian word."""
    stressed_rank = get_stressed_vowel_rank(accented)
    syllables = syllabify(bare)

    parts = []
    for syl_str, vowel_rank in syllables:
        is_stressed = (vowel_rank == stressed_rank)
        ph = convert_syllable(syl_str, is_stressed)
        parts.append(ph.upper() if is_stressed else ph)

    return "-".join(parts) if parts else bare


# ── Stressed form (Unicode combining acute accent) ──────────────────────────

def to_unicode_stressed(accented: str) -> str:
    """Convert 'e' notation (apostrophe after vowel) to Unicode ́ (U+0301)."""
    result = ""
    i = 0
    while i < len(accented):
        result += accented[i]
        if (
            i + 1 < len(accented)
            and accented[i + 1] == "'"
            and accented[i].lower() in VOWELS_RU
        ):
            result += "\u0301"  # combining acute accent
            i += 2
        else:
            i += 1
    return result


# ── Pronunciation tip generator ─────────────────────────────────────────────

def generate_tip(bare: str, accented: str) -> str:
    bare_lo = bare.lower()
    stressed_rank = get_stressed_vowel_rank(accented)

    vowel_rank = 0
    stressed_vowel = None
    for ch in bare_lo:
        if ch in VOWELS_RU:
            if vowel_rank == stressed_rank:
                stressed_vowel = ch
                break
            vowel_rank += 1

    tips = []

    # Vowel-specific tip for the stressed vowel
    vowel_tips = {
        "о": "Stressed о sounds like 'o' in 'more'.",
        "е": "Stressed е sounds like 'ye' in 'yet'.",
        "и": "Stressed и sounds like 'ee' in 'see'.",
        "а": "Stressed а sounds like 'a' in 'father'.",
        "у": "Stressed у sounds like 'oo' in 'moon'.",
        "ы": "Stressed ы has no English equivalent — say 'ee' with lips pulled back.",
        "э": "Stressed э sounds like 'e' in 'bed'.",
        "ю": "Stressed ю sounds like 'yu' in 'yule'.",
        "я": "Stressed я sounds like 'ya' in 'yard'.",
    }
    if stressed_vowel and stressed_vowel in vowel_tips:
        tips.append(vowel_tips[stressed_vowel])

    # Check for unstressed о vowels
    vr = 0
    for ch in bare_lo:
        if ch in VOWELS_RU:
            if ch == "о" and vr != stressed_rank:
                tips.append("Unstressed о is reduced to a short 'a' sound.")
                break
            vr += 1

    # Consonant-specific tips
    if "щ" in bare_lo:
        tips.append("Щ sounds like 'shch' as in 'fresh cheese'.")
    elif "ж" in bare_lo or "ш" in bare_lo:
        tips.append("Ж/Ш are always hard, never softened.")
    elif "ч" in bare_lo:
        tips.append("Ч sounds like 'ch' in 'cheese'.")
    elif "х" in bare_lo:
        tips.append("Х is a guttural 'kh' like in Bach.")
    elif "ц" in bare_lo:
        tips.append("Ц sounds like 'ts' in 'cats'.")

    if "ь" in bare_lo and not tips:
        tips.append("The soft sign (ь) softens the preceding consonant.")

    if not tips:
        vowel_count = sum(1 for c in bare_lo if c in VOWELS_RU)
        if vowel_count > 1:
            tips.append(f"Stress falls on syllable {stressed_rank + 1} of {vowel_count}.")
        else:
            tips.append("Single-syllable word — stress is on the only vowel.")

    return " ".join(tips[:2])


# ── Level heuristic ─────────────────────────────────────────────────────────

A1_WORDS = {
    "музыка", "спорт", "еда", "вода", "хлеб", "дом", "мяч", "игра",
    "кино", "театр", "парк", "город", "магазин", "школа", "книга",
    "мама", "папа", "рыба", "суп", "кофе", "чай", "вино", "пиво",
    "врач", "нога", "рука", "глаз", "нос", "ухо", "сад", "лес",
    "море", "река", "небо", "снег", "дождь", "солнце", "луна",
    "кот", "пёс", "птица", "цвет", "стол", "стул", "кровать",
}


def determine_level(bare: str) -> str:
    if bare in A1_WORDS or len(bare) <= 4:
        return "A1"
    elif len(bare) <= 6:
        return "A2"
    elif len(bare) <= 9:
        return "B1"
    else:
        return "B2"


# ── Categorization ───────────────────────────────────────────────────────────

def categorize(translation: str) -> list[str]:
    """Return list of matching category names for a given English translation."""
    if not translation:
        return []
    t = translation.lower()
    matched = []
    for cat, keywords in CATEGORIES.items():
        for kw in keywords:
            if kw in t:
                matched.append(cat)
                break
    return matched


# ── Main processing ──────────────────────────────────────────────────────────

def download_csv(filename: str) -> str:
    url = BASE_URL + filename
    print(f"  Downloading {url} …", flush=True)
    req = urllib.request.Request(url, headers={"User-Agent": "python-echoo/1.0"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read().decode("utf-8")


def process_rows(content: str, categorized: dict, seen: set):
    reader = csv.DictReader(content.splitlines(), delimiter="\t")
    count = 0
    for row in reader:
        bare = (row.get("bare") or "").strip()
        accented = (row.get("accented") or "").strip()
        translations = (row.get("translations_en") or "").strip()

        if not bare or not translations:
            continue
        if bare in seen:
            continue
        if not re.search(r"[а-яёА-ЯЁ]", bare):
            continue

        seen.add(bare)

        # Use bare as fallback if no accent info
        if not accented:
            accented = bare

        cats = categorize(translations)
        if not cats:
            continue

        # Build word object
        stressed = to_unicode_stressed(accented)
        phonetic = russian_to_phonetic(bare, accented)

        # Meaning: first segment before ';', cleaned
        meaning = translations.split(";")[0].strip().strip('"').strip()
        # Trim to reasonable length
        if len(meaning) > 80:
            meaning = meaning[:77].rstrip(" ,;") + "…"

        tip = generate_tip(bare, accented)
        level = determine_level(bare)

        word = {
            "russian": bare,
            "stressed": stressed,
            "phonetic": phonetic,
            "meaning": meaning,
            "level": level,
            "tip": tip,
        }

        for cat in cats:
            categorized[cat].append(word)
        count += 1

    return count


def main():
    os.makedirs(OUTPUT_DIR, exist_ok=True)

    categorized: dict[str, list] = defaultdict(list)
    seen: set[str] = set()

    for filename in CSV_FILES:
        try:
            content = download_csv(filename)
            n = process_rows(content, categorized, seen)
            print(f"    → {n} words categorized from {filename}")
        except Exception as exc:
            print(f"  ERROR processing {filename}: {exc}")

    print()
    results = {}
    for cat in sorted(categorized):
        words = categorized[cat]

        # Deduplicate (a word may have been added multiple times via multiple cats)
        deduped = []
        seen_in_cat: set[str] = set()
        for w in words:
            if w["russian"] not in seen_in_cat:
                seen_in_cat.add(w["russian"])
                deduped.append(w)

        # Assign ids
        for i, w in enumerate(deduped):
            w["id"] = i + 1

        path = os.path.join(OUTPUT_DIR, f"{cat}.json")
        with open(path, "w", encoding="utf-8") as f:
            json.dump(deduped, f, ensure_ascii=False, indent=2)

        status = "✓" if len(deduped) >= 150 else "⚠ UNDER 150"
        print(f"  {cat:12s}  {len(deduped):4d} words  →  {path}  {status}")
        results[cat] = len(deduped)

    print()
    total_cats = len(results)
    passing = sum(1 for n in results.values() if n >= 150)
    print(f"Generated {total_cats} categories, {passing}/{total_cats} have ≥150 words.")


if __name__ == "__main__":
    main()
