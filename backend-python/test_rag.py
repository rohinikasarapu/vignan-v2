from rag import generate_answer, search

print("🤖 Chatbot started (type 'exit' to stop)\n")

while True:
    q = input("You: ")

    if q.lower() == "exit":
        break

    answer = generate_answer(q)
    print("Bot:", answer)

    images = search(q)["images"]

    if images:
        print("\nImages:")
        for img in images:
            print(img)

    print()