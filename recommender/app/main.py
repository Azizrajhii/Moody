import os
from fastapi import FastAPI, HTTPException, Header, Depends
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
from typing import List
import pandas as pd

from .models import IngestEvent, RecommendationResponse
from .train import train_model, recommend_for_user
from .db import get_engine, fetch_songs_metadata

load_dotenv()


def verify_api_key(x_api_key: str | None = Header(None)):
    expected = os.environ.get('RECOMMENDER_API_KEY')
    # If no key configured, allow access (useful for local dev). Otherwise require match.
    if expected and x_api_key != expected:
        raise HTTPException(status_code=401, detail='Invalid or missing API key')
    return True

app = FastAPI(title="Recommender Prototype")


@app.post('/ingest')
def ingest(event: IngestEvent, _auth: bool = Depends(verify_api_key)):
    os.makedirs('data', exist_ok=True)
    path = os.environ.get('RECOMMENDER_PLAYS_CSV', 'data/plays.csv')
    row = {
        'user_id': event.user_id,
        'song_id': event.song_id,
        'duration': event.duration,
        'completed': int(event.completed or 0),
        'device': event.device,
    }
    df = pd.DataFrame([row])
    header = not os.path.exists(path)
    df.to_csv(path, mode='a', index=False, header=header)
    return JSONResponse({'result': 'success'})


@app.post('/train')
def train(_auth: bool = Depends(verify_api_key)):
    try:
        model_path, mappings_path = train_model()
        return JSONResponse({'result': 'trained', 'model': model_path, 'mappings': mappings_path})
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get('/recommendations/{user_id}')
def recommendations(user_id: int, n: int = 20, _auth: bool = Depends(verify_api_key)):
    try:
        recs = recommend_for_user(user_id, N=n)
        # If DB integration is enabled, fetch song metadata to return full objects
        use_db = os.environ.get('USE_DB', 'false').lower() in ('1', 'true', 'yes')
        if use_db and recs:
            engine = get_engine()
            songs = fetch_songs_metadata(engine, recs)
            return RecommendationResponse(user_id=user_id, recommendations=songs)

        return RecommendationResponse(user_id=user_id, recommendations=recs)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get('/health')
def health():
    return {'status': 'ok', 'service': 'recommender'}


if __name__ == '__main__':
    import uvicorn
    uvicorn.run('app.main:app', host='0.0.0.0', port=int(os.environ.get('PORT', 9000)), reload=True)
