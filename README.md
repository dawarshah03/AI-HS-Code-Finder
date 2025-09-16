# AI HS Code Finder
## Problem

Classifying products into the correct **Harmonized System (HS) codes** is a critical but highly complex task in international trade. Businesses often struggle with:
- Searching thousands of codes manually.
- Errors in classification leading to **delays, fines, and compliance issues.**
- Time-consuming customs clearance processes.

## Solution

This project is an **AI-powered HS Code Finder** that uses a hybrid approach of **semantic search, keyword retrieval, and reranking.**
It allows users to quickly find the most relevant HS codes for their products with a **simple text.**

The system combines:
- **BM25 keyword search** for precise matches.
- **FAISS vector search** for semantic similarity.
- **CrossEncoder reranker** for improved ranking of candidates.

The result is an accurate, fast, and user-friendly system that reduces manual effort and classification errors.

## What We Built

We are helping users by:
- **Classifying HS codes** from product descriptions.
- Providing **HS6 and HS8 breakdowns** for detailed trade classification.
- Delivering results with **confidence scores.**
- Offering a modern UI with search history and direct links to official tariff sources.

## Dataset

We used the dataset **uk-commodities-report** (included in the repository).
This dataset contains UK commodity codes with raw and cleaned product descriptions.

From this dataset we generated:
- commodities_processed.parquet
- embeddings_all-MiniLM-L6-v2.npy
- faiss_index.idx
- meta_codes.json

These artifacts are stored in the **hs_pipeline/** folder and power the AI model.

## Project Structure

- **server/app.py** – Flask backend API
- **ui/** – React frontend
- **Model & Data/Data Cleaning HS Codes.ipynb** – preprocessing & training notebook
- **Model & Data/uk-commodities-report** – dataset
- **hs_pipeline/commodities_processed.parquet** – cleaned dataset
- **hs_pipeline/embeddings_all-MiniLM-L6-v2.npy** – embeddings
- **hs_pipeline/faiss_index.idx** – FAISS index
- **hs_pipeline/meta_codes.json** – metadata

## Backend

- **app.py:** Loads preprocessed data and models, handles search requests.
- Combines **BM25 + FAISS + CrossEncoder** into a hybrid search pipeline.
- Exposes a simple REST API **(/api/search, /api/health).**

## Frontend

- Built with React + Tailwind CSS.
- Features:
  - Clean search interface.
  - Search history tracking.
  - HS code recommendations with descriptions.
  - Links to official **UK Trade Tariff** website.
- Communicates with backend using Axios.

## Tech Stack

- **Frontend:** React, Tailwind CSS, Axios
- **Backend:** Flask, Flask-CORS, SentenceTransformers, FAISS, Rank-BM25, CrossEncoder
- **Data Processing:** Pandas, NumPy, NLTK, Scikit-learn
- **Dataset:** uk-commodities-report

## How It Works

1. User enters a product description (e.g., “men’s cotton t-shirt”).  
2. The frontend sends query → backend (`/api/search`).  
3. Backend pipeline:  
   - Normalize text → BM25 retrieval → FAISS semantic search.  
   - Combine scores → rerank with CrossEncoder.  
4. Top HS codes are returned with HS6 / HS8 breakdowns and confidence.  
5. Frontend displays results with links and stores in search history.  

## Requirements

### Backend requires:

- flask
- flask-cors
- sentence-transformers
- faiss-cpu
- rank-bm25
- pandas
- numpy
- nltk
- scikit-learn

### Frontend requires:

- react
- tailwindcss
- axios

## Screenshots

<img width="1919" height="905" alt="image" src="https://github.com/user-attachments/assets/802c27e4-b06e-499b-8f7f-ab6df0ba476e" />
<img width="1917" height="907" alt="image" src="https://github.com/user-attachments/assets/6b036ee0-0971-4363-aa57-0a16a28421e1" />
<img width="1919" height="551" alt="image" src="https://github.com/user-attachments/assets/f0bf3d78-0b0d-455f-a9b1-d2aa64c13a7a" />

### About Page

<img width="1919" height="907" alt="image" src="https://github.com/user-attachments/assets/d3c9014b-b66c-4b1d-9340-12cb6e8e2096" />
