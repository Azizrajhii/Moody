import os
import pickle
import pandas as pd
from collections import Counter, defaultdict

from .db import get_engine

DATA_PATH = os.environ.get('RECOMMENDER_PLAYS_CSV', 'data/plays.csv')
MODEL_PATH = os.environ.get('RECOMMENDER_MODEL_PATH', 'data/model.pkl')
MAPPINGS_PATH = os.environ.get('RECOMMENDER_MAP_PATH', 'data/mappings.pkl')


def load_plays():
    use_db = os.environ.get('USE_DB', 'false').lower() in ('1', 'true', 'yes')
    if use_db:
        engine = get_engine()
        return pd.read_sql('SELECT user_id, song_id, completed, duration FROM plays', con=engine)

    return pd.read_csv(DATA_PATH)


def _interaction_weight(row):
    completed = bool(row.get('completed', False))
    duration = int(row.get('duration') or 0)
    weight = 1.0
    if completed:
        weight += 2.0
    weight += min(duration / 120.0, 2.0)
    return max(weight, 1.0)


def build_recommender(df: pd.DataFrame):
    df = df.dropna(subset=['user_id', 'song_id'])
    df['user_id'] = df['user_id'].astype(int)
    df['song_id'] = df['song_id'].astype(int)

    user_songs = defaultdict(dict)
    song_popularity = Counter()

    for _, row in df.iterrows():
        user_id = int(row['user_id'])
        song_id = int(row['song_id'])
        weight = _interaction_weight(row)
        user_songs[user_id][song_id] = user_songs[user_id].get(song_id, 0) + weight
        song_popularity[song_id] += 1

    cooccurrence = defaultdict(Counter)
    for songs in user_songs.values():
        for song_i, weight_i in songs.items():
            for song_j, weight_j in songs.items():
                if song_i == song_j:
                    continue
                cooccurrence[song_i][song_j] += min(weight_i, weight_j)

    return {
        'user_songs': {user: dict(songs) for user, songs in user_songs.items()},
        'song_popularity': dict(song_popularity),
        'cooccurrence': {song: dict(neighbors) for song, neighbors in cooccurrence.items()},
    }


def train_model():
    df = load_plays()
    model = build_recommender(df)

    os.makedirs(os.path.dirname(MODEL_PATH) or '.', exist_ok=True)
    with open(MODEL_PATH, 'wb') as f:
        pickle.dump(model, f)

    mappings = {
        'user_ids': sorted(model['user_songs'].keys()),
        'song_ids': sorted(model['song_popularity'].keys()),
    }
    with open(MAPPINGS_PATH, 'wb') as f:
        pickle.dump(mappings, f)

    return MODEL_PATH, MAPPINGS_PATH


def load_model():
    with open(MODEL_PATH, 'rb') as f:
        model = pickle.load(f)
    with open(MAPPINGS_PATH, 'rb') as f:
        mappings = pickle.load(f)
    return model, mappings


def _top_popular(song_popularity, played, N):
    popular = sorted(song_popularity.items(), key=lambda item: (-item[1], item[0]))
    return [song_id for song_id, _ in popular if song_id not in played][:N]


def recommend_for_user(user_id: int, N=20):
    model, mappings = load_model()
    user_songs = model.get('user_songs', {})
    song_popularity = model.get('song_popularity', {})
    cooccurrence = model.get('cooccurrence', {})

    played = set(user_songs.get(user_id, {}).keys())
    if not played:
        return _top_popular(song_popularity, set(), N)

    scores = Counter()
    for song_id, play_weight in user_songs[user_id].items():
        neighbors = cooccurrence.get(song_id, {})
        for neighbor_id, co_weight in neighbors.items():
            if neighbor_id not in played:
                scores[neighbor_id] += co_weight * play_weight

    if not scores:
        return _top_popular(song_popularity, played, N)

    for song_id, popularity in song_popularity.items():
        if song_id not in played:
            scores[song_id] += 0.05 * popularity

    recommendations = [song_id for song_id, _ in scores.most_common(N)]
    return recommendations[:N]
