import faiss
import numpy as np
import pickle
from sentence_transformers import SentenceTransformer
from clean_data import docs

model = SentenceTransformer("all-MiniLM-L6-v2")

texts = [d["text"] for d in docs]
embeddings = model.encode(texts)

embeddings = np.array(embeddings).astype("float32")

index = faiss.IndexFlatL2(embeddings.shape[1])
index.add(embeddings)

faiss.write_index(index, "index.faiss")

with open("docs.pkl", "wb") as f:
    pickle.dump(docs, f)

print("DONE")