import os
import pandas as pd
from sqlalchemy import create_engine, text


def get_engine():
    # Prefer full URL if provided
    url = os.environ.get('RECOMMENDER_DATABASE_URL')
    if url:
        return create_engine(url)

    user = os.environ.get('RECOMMENDER_DB_USER', 'root')
    password = os.environ.get('RECOMMENDER_DB_PASSWORD', '')
    host = os.environ.get('RECOMMENDER_DB_HOST', '127.0.0.1')
    port = os.environ.get('RECOMMENDER_DB_PORT', '3306')
    name = os.environ.get('RECOMMENDER_DB_NAME', 'laravel')

    conn_str = f'mysql+mysqlconnector://{user}:{password}@{host}:{port}/{name}'
    return create_engine(conn_str)


def load_plays_df(engine):
    query = text('SELECT user_id, song_id, completed, duration FROM plays')
    return pd.read_sql(query, con=engine)


def fetch_songs_metadata(engine, song_ids):
    if not song_ids:
        return []
    # ensure unique and numeric
    ids = [int(s) for s in dict.fromkeys(song_ids)]
    q = text('SELECT id, name, url, cover, artist_id FROM songs WHERE id IN :ids')
    df = pd.read_sql(q.bindparams(ids=tuple(ids)), con=engine)
    # convert to list of dicts preserving input order
    meta = {row['id']: {
        'id': int(row['id']),
        'name': row.get('name'),
        'url': row.get('url'),
        'cover': row.get('cover'),
        'artist_id': int(row['artist_id']) if row.get('artist_id') is not None else None
    } for _, row in df.iterrows()}

    return [meta.get(int(i)) for i in ids if meta.get(int(i))]
