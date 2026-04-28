from flask import Flask, request, jsonify, make_response
from flask_cors import CORS

from rag import search
# from llm import generate_answer   # 🔥 optional (enable later)

app = Flask(__name__)

# 🔥 CORS FIX (important)
CORS(app, resources={r"/*": {"origins": "*"}})


# ✅ Home route
@app.route("/")
def home():
    return {"message": "Campus GPT Backend Running 🚀"}


# 🔊 TTS ROUTE (browser TTS preferred, but keeping safe)
@app.route("/tts", methods=["POST", "OPTIONS"])
def tts():
    if request.method == "OPTIONS":
        response = make_response()
        response.headers["Access-Control-Allow-Origin"] = "*"
        response.headers["Access-Control-Allow-Headers"] = "*"
        response.headers["Access-Control-Allow-Methods"] = "POST, OPTIONS"
        return response

    data = request.json
    text = data.get("text", "")

    # 👉 returning text only (frontend speechSynthesis will speak)
    return jsonify({"text": text})


# 🤖 MAIN CHAT API
@app.route("/chat", methods=["POST"])
def chat():
    data = request.json
    query = data.get("message")

    if not query:
        return jsonify({"error": "No query provided"}), 400

    try:
        # 🔍 Step 1: Search
        response = search(query)

        results = response.get("results", [])
        images = response.get("images", [])

        print("🔍 RESULTS:", results)   # debug

        # 🧠 Step 2: Build context
        texts = [item.get("text", "") for item in results if item.get("text")]

        # 🔥 Fallback if no data
        if not texts:
            texts = [
                "Hostel provides purified drinking water",
                "Hostel has 24/7 electricity and water",
                "Hostel provides food and security",
                "Hostel ensures safe and disciplined environment"
            ]

        context = "\n".join(texts)

        # 🤖 Step 3: Answer (safe)
        # answer = generate_answer(context, query)   # enable later
        answer = f"Here are the details:\n\n{context}"

        # 🔥 Extra fallback
        if not answer.strip():
            answer = context

        # ✅ Step 4: Response
        return jsonify({
            "answer": answer,
            "results": results,
            "images": images
        })

    except Exception as e:
        print("❌ ERROR:", e)

        return jsonify({
            "answer": "⚠️ Server error",
            "results": [],
            "images": []
        }), 500


# 🚀 Run server
if __name__ == "__main__":
    app.run(port=5001, debug=True)