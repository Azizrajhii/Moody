Recommender prototype
=====================

Prototype FastAPI microservice for implicit recommendations using the `implicit` library.

Quickstart
---------

1. Create a virtualenv and install dependencies:

```bash
python -m venv .venv
source .venv/bin/activate   # or .venv\Scripts\activate on Windows
pip install -r requirements.txt
```

2. Provide play events CSV at `data/plays.csv` or POST events to `/ingest`.

3. Train the model (or call `/train`):

```bash
uvicorn app.main:app --reload --port 9000
# then POST /train or call train.train_model()
```

4. Get recommendations:

GET /recommendations/{user_id}?n=20

DB Integration
--------------
Set `USE_DB=true` and provide DB connection via `RECOMMENDER_DATABASE_URL` or the individual env vars:

- `RECOMMENDER_DB_USER`
- `RECOMMENDER_DB_PASSWORD`
- `RECOMMENDER_DB_HOST`
- `RECOMMENDER_DB_PORT`
- `RECOMMENDER_DB_NAME`

When `USE_DB` is enabled the service will read `plays` from the Laravel database and return song metadata for recommendations.

API Key (security)
------------------
Set `RECOMMENDER_API_KEY` to a strong secret in `recommender/.env` and set the same value in `laravel-project/.env` as `RECOMMENDER_API_KEY`.
All requests to `/ingest`, `/train` and `/recommendations` must include the header:

```
X-API-KEY: <RECOMMENDER_API_KEY>
```

Example curl with header:

```bash
curl -H "X-API-KEY: change_this_to_a_secret" http://localhost:9000/recommendations/1
```

Health check
------------

The service also exposes a lightweight health endpoint:

```bash
curl http://localhost:9000/health
```

Laravel integration
-------------------
When `RECOMMENDER_URL` is set in `laravel-project/.env`, the Laravel app forwards recommendation requests to this service and uses the same API key header.

The Laravel `EventController` also forwards play events to `/ingest` so the recommender can build a playback history.

VS Code task
------------
A VS Code task is available in `Moody/.vscode/tasks.json` to start the service without opening PowerShell manually.

Use the command palette and run the task `Start Recommender Service`.

Notes
-----
- This is a minimal prototype intended for experimentation. For production use, add authentication, robust storage, monitoring, and batch pipelines.
