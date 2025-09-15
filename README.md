# Personal Finance Tracker (Figma → React + Tailwind → FastAPI → Hugging Face)

This is a small, ready-to-run template you can pair with a Figma export (replace `src/App.jsx` with your Locofy/Anima code if desired). It tracks income/expenses and generates a short AI insight with Hugging Face.

## 1) Backend (FastAPI)
```bash
cd backend
python -m venv .venv && source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env  # fill in HF_API_KEY
uvicorn main:app --reload
```
- API runs at `http://127.0.0.1:8000`
- Endpoints:
  - `GET /categories`
  - `GET /transactions`
  - `POST /transactions` (body: {date, description, amount, type, category_id?})
  - `DELETE /transactions/{id}`
  - `GET /insight` (uses HF if `HF_API_KEY` set; otherwise a safe fallback)

## 2) Frontend (React + Tailwind + Vite)
```bash
cd frontend
npm install
npm run dev
```
- App at `http://127.0.0.1:5173`
- To change backend URL: create `.env` in `frontend` with `VITE_API_BASE=http://127.0.0.1:8000`

## 3) Connect to Figma
- Design in Figma → export with **Locofy**/**Anima** as React + Tailwind.
- Replace UI pieces inside `src/App.jsx` while keeping the fetch calls to the API.

## 4) Notes
- Database: SQLite (`finance.db` in `backend`).
- Default categories are seeded on first start.
- Safe to commit (avoid committing `.env`).

Enjoy!
"# figma-llm-finance-tracker" 
"# figma-llm-finance-tracker"
"# figma-llm-finance-tracker" 
