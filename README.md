# AI Voice Incident Response Assistant

This repository contains an Electron-based cross-platform voice incident response assistant and a Python email notification helper for Viber events.

## Project Structure

- `emai.py` - Python script to send automated HTML email notifications using SMTP.
- `voice-orb/electron/` - Electron application source code.
  - `main.js` - Electron main process entry point.
  - `index.html` / `select.html` - Electron front-end pages.
  - `db.js` - Database or local storage helper.
  - `package.json` - Electron app dependencies and build configuration.
- `Dockerfile` - Docker setup for building and running the Electron app in a Linux container.
- `.gitignore` and `.dockerignore` - Ignore files for git and Docker.

## Requirements

- Docker installed for container builds.
- Node.js 18 compatible environment if running locally.
- Electron app dependencies are defined in `voice-orb/electron/package.json`.

## How to build and run with Docker

From the repository root:

```bash
docker build -t voice-orb-app .
docker run --rm -e DISPLAY=$DISPLAY -v /tmp/.X11-unix:/tmp/.X11-unix voice-orb-app
```

> Note: Running Electron GUI in Docker requires an X server on Linux. On macOS and Windows, use an X server or other GUI forwarding solution.

## How to run the Python notification script

Run the script directly with Python:

```bash
python emai.py
```

For voice notification command-line mode:

```bash
python emai.py voice <success|fail> <subject> <send_email|true|false> [body]
```

Example:

```bash
python emai.py voice success "Voice Alert" true "New Viber message received"
```

## GitHub Repository

`https://github.com/Vishwajanek333/AI-Voice-Incident-Response-Assistant-.git`

## Notes

- The Dockerfile installs the required Linux dependencies for Electron.
- The Electron project is configured via `voice-orb/electron/package.json`.
- The app uses native modules like `sharp` and `sqlite3`, so the Docker build includes toolchain packages.
