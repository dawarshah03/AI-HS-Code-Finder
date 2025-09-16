# server/app.py
from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
import numpy as np
import faiss
import json
import re
import unicodedata
from pathlib import Path
from sentence_transformers import SentenceTransformer, CrossEncoder
from rank_bm25 import BM25Okapi
from nltk.stem import WordNetLemmatizer
from nltk import word_tokenize
import nltk

# Download NLTK resources
nltk.download('punkt', quiet=True)
nltk.download('wordnet', quiet=True)

app = Flask(__name__)
CORS(app)  # Enable CORS for React frontend

# Initialize models and data
print("Loading models and data...")

# Define paths
BASE_DIR = Path(__file__).parent.parent
HS_PIPELINE_DIR = BASE_DIR / 'hs_pipeline'

# Load processed data
df = pd.read_parquet(HS_PIPELINE_DIR / 'commodities_processed.parquet')

# Load embeddings and FAISS index
embeddings = np.load(HS_PIPELINE_DIR / 'embeddings_all-MiniLM-L6-v2.npy')
index = faiss.read_index(str(HS_PIPELINE_DIR / 'faiss_index.idx'))

# Load metadata
with open(HS_PIPELINE_DIR / 'meta_codes.json', 'r') as f:
    meta_data = json.load(f)

doc_codes = meta_data['codes']
doc_descs = meta_data['descs']
doc_hs6 = meta_data['hs6']
doc_hs8 = meta_data['hs8']

# Initialize models
embed_model = SentenceTransformer("all-MiniLM-L6-v2")
reranker = CrossEncoder("cross-encoder/ms-marco-MiniLM-L-6-v2")

# Text normalization
lemmatizer = WordNetLemmatizer()
ABBREV = {
    'pcs': 'pieces', 'pc': 'piece', 'pce': 'piece', 'qty': 'quantity', 'pkg': 'package',
    'ctn': 'carton', 'ltr': 'litre', 'ltrs': 'litres', 'g': 'gram', 'gr': 'gram',
    'kg': 'kilogram', 'mm': 'millimetre', 'cm': 'centimetre', 'mtrs': 'metre', 'm': 'metre',
    'usb': 'usb', 'hd': 'hard drive', 'ssd': 'solid state drive', 'hdmi': 'hdmi',
    'ml': 'millilitre', 'oz': 'ounce'
}

def simple_lemmatize(text: str) -> str:
    toks = word_tokenize(text)
    toks = [lemmatizer.lemmatize(t.lower()) for t in toks if t.strip()]
    return " ".join(toks)

def normalize_text(text: str) -> dict:
    if text is None:
        text = ""
    text = unicodedata.normalize('NFKC', str(text)).lower()
    parent_meta = re.findall(r'\((.*?)\)', text)
    t = re.sub(r'\(.*?\)', ' ', text)
    t = re.sub(r'[\u2013\u2014/\\\-]', ' ', t)
    t = re.sub(r'[^a-z0-9\.\s%]', ' ', t)
    t = re.sub(r'\s+', ' ', t).strip()
    for abbr, full in ABBREV.items():
        t = re.sub(r'\b' + re.escape(abbr) + r'\b', full, t)
    lem = simple_lemmatize(t)
    return {
        'text_norm': lem,
        'text_short': lem[:200],
        'text_meta': " ".join(parent_meta)
    }

# Tokenizer (consistent with notebook)
def tokenizer(text):
    return re.findall(r"\w+", text.lower())

# Prepare BM25 corpus
bm25 = BM25Okapi(df['desc_short'].fillna('').map(tokenizer).tolist())

# Hybrid search
def hybrid_search(query, topn=20, alpha=0.5):
    bm25_scores = bm25.get_scores(tokenizer(query))
    bm25_norm = (bm25_scores - bm25_scores.min()) / (bm25_scores.max() - bm25_scores.min() + 1e-9)

    query_emb = embed_model.encode([query], normalize_embeddings=True)
    ann_scores = np.dot(embeddings, query_emb.T).squeeze()
    ann_norm = (ann_scores - ann_scores.min()) / (ann_scores.max() - ann_scores.min() + 1e-9)

    length_penalty = np.log1p(df["desc_short"].str.len()) / 10
    combined = (alpha * bm25_norm + (1 - alpha) * ann_norm) * length_penalty

    top_idx = np.argsort(combined)[::-1][:topn]
    results = df.iloc[top_idx][["commodity__code", "hs6", "hs8", "desc_short"]].copy()
    results["bm25_score"] = bm25_norm[top_idx]
    results["ann_score"] = ann_norm[top_idx]
    results["combined"] = combined[top_idx]
    return results

# Hybrid + Rerank
def hybrid_rerank(query, topn=5):
    candidates = hybrid_search(query, topn=20, alpha=0.5)
    pairs = [(query, row["desc_short"]) for _, row in candidates.iterrows()]
    scores = reranker.predict(pairs)
    candidates = candidates.copy()
    candidates["rerank"] = scores
    candidates = candidates.sort_values("rerank", ascending=False)

    predictions = []
    for _, row in candidates.head(topn).iterrows():
        predictions.append({
            "code_10": row["commodity__code"],
            "hs8": row["hs8"],
            "hs6": row["hs6"],
            "desc": row["desc_short"],
            "scores": {
                "bm25_norm": float(row["bm25_score"]),
                "ann_score": float(row["ann_score"]),
                "rerank": float(row["rerank"])
            }
        })
    return predictions

# API Routes
@app.route('/api/search', methods=['POST'])
def search():
    try:
        data = request.get_json()
        query = data.get('query', '')
        if not query:
            return jsonify({'error': 'Query is required'}), 400
        predictions = hybrid_rerank(query, topn=4)
        results = [{
            'hs_code': p['code_10'],
            'hs6': p['hs6'],
            'hs8': p['hs8'],
            'description': p['desc'],
            'confidence': p['scores']['rerank']
        } for p in predictions]
        return jsonify({'results': results})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'healthy', 'model': 'all-MiniLM-L6-v2'})

if __name__ == '__main__':
    print("HS Code Recommendation API is starting...")
    app.run(debug=True, host='0.0.0.0', port=5000)