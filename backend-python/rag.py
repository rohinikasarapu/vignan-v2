import faiss
import pickle
import numpy as np
from sentence_transformers import SentenceTransformer
from transformers import AutoTokenizer, AutoModelForCausalLM

# ==============================
# 🔥 CATEGORY KEYWORDS (SCALABLE)
# ==============================
CATEGORY_KEYWORDS = {
    "hostel_fee": ["hostel fee", "fee", "cost"],
    "hostel_menu": ["menu", "food", "mess"],
    "hostel": ["hostel", "facilities", "room"],
    "placement": ["placement", "company", "job"],
    "toppers": ["topper", "toppers", "rank", "cgpa", "top student"],
    "bus":["bus"]
}

def detect_category(query):
    query = query.lower()

    best_match = None
    max_score = 0

    for category, keywords in CATEGORY_KEYWORDS.items():
        score = sum(1 for word in keywords if word in query)

        if score > max_score:
            max_score = score
            best_match = category

    return best_match


# ==============================
# 🤖 LOAD TINYLLAMA (SAFE)
# ==============================
print("🤖 Loading TinyLlama...")

model_name = "TinyLlama/TinyLlama-1.1B-Chat-v1.0"

try:
    tokenizer = AutoTokenizer.from_pretrained(model_name)
    llm_model = AutoModelForCausalLM.from_pretrained(model_name)
    print("✅ TinyLlama loaded")
except:
    print("⚠️ TinyLlama failed, using FAISS only")
    tokenizer = None
    llm_model = None


# ==============================
# 🔥 LOAD EMBEDDING MODEL
# ==============================
model = SentenceTransformer("all-MiniLM-L6-v2")


# ==============================
# 🔥 LOAD DATA
# ==============================
index = faiss.read_index("index.faiss")

with open("docs.pkl", "rb") as f:
    docs = pickle.load(f)


# ==============================
# 🖼 CATEGORY IMAGES (OPTIONAL)
# ==============================
CATEGORY_IMAGES = {
    "hostel": [
        "https://www.view.edu.in/images/h1.jpg",
        "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf",
        "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2"
    ],
    "placement": [
        "https://images.unsplash.com/photo-1551836022-d5d88e9218df"
    ]
}


# ==============================
# 🔍 HYBRID SEARCH
# ==============================
def search(query, k=5):
    target_category = detect_category(query)

    # 🔥 Step 1: If category found → STRICT FILTER
    if target_category:
        category_results = [
            d for d in docs if d.get("category") == target_category
        ]

        if category_results:
            return {
                "results": category_results[:7],
                "images": CATEGORY_IMAGES.get(target_category, [])
            }

    # 🔥 Step 2: FAISS fallback
    q_vec = model.encode([query]).astype("float32")
    distances, indices = index.search(q_vec, k)

    results = []
    for idx in indices[0]:
        if idx < len(docs):
            results.append(docs[idx])

    return {
        "results": results,
        "images": []
    }
# ==============================
# 🤖 GENERATE ANSWER
from llm import generate_answer as llm_answer

def generate_answer(query):
    search_data = search(query)
    results = search_data["results"]

    # 🔥 convert to clean context
    texts = [
        r.get("text", str(r)) if isinstance(r, dict) else str(r)
        for r in results
    ]

    # 🔥 remove duplicates
    unique_texts = list(dict.fromkeys(texts))

    if not unique_texts:
        return "Information not available."

    # 🔥 limit context (important for API)
    context = "\n".join(unique_texts)[:2000]

    # 🔥 TRY LLM FIRST
    try:
        return llm_answer(context, query)
    except:
        # 🔥 fallback (very important)
        return "\n".join([f"✔ {t}" for t in unique_texts])