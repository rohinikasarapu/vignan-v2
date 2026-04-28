def generate_answer(context, question):
    url = "https://api.groq.com/openai/v1/chat/completions"

    headers = {
        "Authorization": f"Bearer {API_KEY}",
        "Content-Type": "application/json"
    }

    data = {
        "model": "llama3-8b-8192",
        "messages": [
            {"role": "system", "content": "Answer only from context."},
            {"role": "user", "content": f"Context:\n{context}\n\nQuestion:{question}"}
        ],
        "temperature": 0.3
    }

    try:
        res = requests.post(url, headers=headers, json=data)

        print("STATUS:", res.status_code)   # 🔥 ADD THIS
        print("RAW RESPONSE:", res.text)    # 🔥 ADD THIS

        res.raise_for_status()

        result = res.json()

        return result["choices"][0]["message"]["content"]

    except Exception as e:
        print("❌ ERROR:", e)
        return "LLM failed"