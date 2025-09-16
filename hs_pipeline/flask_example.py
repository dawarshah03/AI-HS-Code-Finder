
from flask import Flask, request, jsonify
from sentence_transformers import SentenceTransformer, CrossEncoder
import faiss, numpy as np, json

app = Flask(__name__)

# load models and index
embed_model = SentenceTransformer('all-MiniLM-L6-v2')
reranker = CrossEncoder('cross-encoder/ms-marco-MiniLM-L-6-v2')
index = faiss.read_index('hs_pipeline/faiss_index.idx')
with open('hs_pipeline/meta_codes.json', 'r') as f:
    meta = json.load(f)

doc_codes, doc_descs, doc_hs6, doc_hs8 = meta['codes'], meta['descs'], meta['hs6'], meta['hs8']

def pipeline(query):
    # TODO: implement: embed -> ANN -> BM25 -> union -> rerank -> return
    return []

@app.route('/predict', methods=['POST'])
def predict():
    data = request.json
    q = data.get('query', '')
    res = pipeline(q)
    return jsonify(res)

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)
