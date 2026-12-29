# Restore Test Notes

Simple React + Express + SQLite app for verifying server snapshot and backup restoration.

## Run with Docker

```sh
docker build -t restore-test-notes .
docker volume create restore-test-notes-data
docker run -d --name restore-test-notes -p 3000:3000 \
  -v restore-test-notes-data:/data restore-test-notes
```

Open <http://localhost:3000>. The SQLite database is stored at `/data/notes.db` inside the container. Keep the `/data` volume when recreating or redeploying the container to retain notes.

## Run locally

```sh
npm install
npm run build
node server.js
```

The local process needs permission to create `/data`; Docker creates it automatically.
