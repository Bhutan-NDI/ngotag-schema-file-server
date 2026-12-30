# Ngotag Schema File Server

A lightweight **Deno-based JSON-LD schema file server** for serving and managing verifiable credential schemas, designed for Self-Sovereign Identity (SSI) projects. Supports JWT authentication and Docker deployments.

---

## Features

* Serve JSON-LD schema files via HTTP GET
* Supports UUID or alphanumeric schema IDs
* JWT-based auth for protected routes
* CORS-enabled for public access
* Deno setup with import map and lockfile

---

## Setup

1. **Clone repository**

```bash
git clone https://github.com/Bhutan-NDI/ngotag-schema-file-server.git
cd ngotag-schema-file-server
```

2. **Cache dependencies**

```bash
deno task cache
```

3. **Create `.env` file** (based on `.env.sample`)

```env
JWT_TOKEN_SECRET=your-base64-secret
ISSUER=your-issuer
APP_PORT=4000
```

`JWT_TOKEN_SECRET` is required: base64 that decodes to at least 32 bytes
(`openssl rand -base64 32`). The server refuses to start without it, or with the
sample placeholder.

4. **Start server (dev or prod)**

```bash
deno task dev   # development with watch
deno task start # production
```

---

## Upload tokens

`POST /schemas` needs a bearer token signed with `JWT_TOKEN_SECRET`. The server
no longer prints one at startup. Mint one with an expiry of 1 to 365 days, using
the same environment as the server:

```bash
deno task token --days 90
```

The token goes to stdout and its id and expiry to stderr. Store it in the
consumer's secret (`SCHEMA_FILE_SERVER_TOKEN` for the platform ledger,
`FILE_SERVER_TOKEN` for agents) and mint a new one before it expires. Tokens
without an expiry are refused, and changing `JWT_TOKEN_SECRET` invalidates every
token.

---

## Docker Deployment

```bash
docker build -t ngotag-schema-server .
docker run -d -p 8000:8000 --env-file .env ngotag-schema-server
```

* Schemas are accessible under `/app/schemas` in the container

---

## Scripts (`deno task`)

* `dev` – Start server in watch mode
* `start` – Production start
* `cache` – Cache & lock dependencies
* `lint` – Lint TypeScript files
* `fmt` – Format code
* `check` – Type check files
* `test` – Run the tests
* `token` – Mint an upload token (`--days <1-365>`)
* `docker-start` – Start server in Docker

---

## Security Notes

* Only enable required permissions: `--allow-net`, `--allow-env`, `--allow-read=/app/schemas`, `--allow-write=/app/schemas`
* Schema IDs must match `^[\w-]+$` on both read and write, so no path can leave `schemas/`
* Schemas are create-only: an existing ID is refused, even under concurrent uploads
* Restrict network access to `POST /schemas` to the services that upload schemas
* Keep secrets in `.env`

---

## License

MIT License © 2026 Bhutan-NDI
