# 📦 Releases

All official releases are published on GitHub Releases. Each release contains:
- **Backend:** Compiled Go binary (`finance-app-backend`) — run directly without compiling.
- **Frontend:** Nuxt 4 build output (`.output/`) — run directly without building.

## Current Release

| Component | Version | Link |
|-----------|---------|------|
| Backend | `v1.0.0` | _(auto-generated on push to `main`)_ |
| Frontend | `v1.0.0` | _(auto-generated on push to `main`)_ |

## How to Use Release on VPS

### Backend (Go)
```bash
# Download the binary from the latest GitHub Release
chmod +x finance-app-backend
./finance-app-backend
# Server will start on http://localhost:8080 (default PORT env)
```

### Frontend (Nuxt 4)
```bash
# Extract/download the .output/ directory from the latest GitHub Release
# Option 1: Run preview server
pnpm preview

# Option 2: Direct Node execution
node .output/server/index.mjs
```

## Release Process

CI/CD pipelines (`.github/workflows/ci.yml`) auto-publish releases on every push to `main`:
- Backend: builds Go binary → uploads → GitHub Release with tag `v1.0.<run_number>`
- Frontend: builds Nuxt → uploads `.output/` → GitHub Release with tag `v1.0.<run_number>`

No manual steps required for each release.

## Versioning

Uses **Semantic Versioning** `MAJOR.MINOR.PATCH`. The CI currently prefixes `v1.0.` followed by the GitHub Actions run number (e.g., `v1.0.1`, `v1.0.2`). For manual version bumps, edit the `tag_name` in the respective workflow file.