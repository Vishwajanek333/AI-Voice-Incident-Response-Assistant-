# 🎙️ AI Voice Incident Response Assistant

<div >

### AI-Powered Cross-Platform Voice Incident Response Desktop Application

An intelligent **Electron + Python** desktop application that enables **voice-based incident management**, **automated email notifications**, and **cross-platform deployment** using Docker.

<br>

<img src="working.png.png" alt="AI Voice Incident Response Assistant Workflow" width="1000"/>

<br>

> **Project Workflow Architecture**


</div>

---

# 📑 Table of Contents

- [📖 Overview](#-overview)
- [🎯 Project Objectives](#-project-objectives)
- [✨ Features](#-features)
- [🏗️ System Architecture](#️-system-architecture)
- [🔄 Application Workflow](#-application-workflow)
- [💻 Technology Stack](#-technology-stack)
- [📂 Project Structure](#-project-structure)
- [⚙️ Installation](#️-installation)
- [🔧 Configuration](#-configuration)
- [▶️ Running the Application](#️-running-the-application)
- [🐳 Docker Deployment](#-docker-deployment)
- [🚀 Usage](#-usage)
- [📄 Module Description](#-module-description)
- [🗄️ Database](#️-database)
- [🔒 Security](#-security)
- [⚠️ Error Handling](#️-error-handling)
- [🚀 Future Enhancements](#-future-enhancements)
- [🛠️ Troubleshooting](#️-troubleshooting)
- [🤝 Contributing](#-contributing)
- [📜 License](#-license)
- [👨‍💻 Author](#-author)

---

# 📖 Overview

## Introduction

AI Voice Incident Response Assistant is a cross-platform desktop application designed to
help users manage incidents using voice commands while automatically sending notification
emails through SMTP.

The application combines Electron for the desktop interface and Python for notification
automation. Docker support is included to simplify deployment and provide a consistent
runtime environment.

---

# 🎯 Project Objectives

The main objectives of this project are:

- Provide a voice-enabled desktop assistant.
- Automate incident notifications.
- Reduce manual intervention.
- Improve response time.
- Support cross-platform execution.
- Provide Docker-based deployment.
- Enable future AI integration.

---

# ✨ Features

- 🎤 Voice Command Support
- 📧 Automatic Email Notification
- 💻 Cross Platform Desktop Application
- 🐳 Docker Support
- 🗄️ Local Database
- 🔔 Incident Notification
- ⚡ Fast Startup
- 🔒 Secure SMTP Authentication
- 🖥️ Electron Desktop Interface
- 📊 Structured Project Architecture

---

# 🏗️ System Architecture

```text
                +----------------------+
                |      User            |
                +----------+-----------+
                           |
                           |
                    Voice Commands
                           |
                           v
               +----------------------+
               | Electron Frontend    |
               +----------+-----------+
                          |
             IPC Communication
                          |
                          v
               +----------------------+
               | Electron Main        |
               +----------+-----------+
                          |
          +---------------+----------------+
          |                                |
          |                                |
          v                                v
 +----------------+                +----------------+
 | SQLite DB      |                | Python SMTP    |
 +----------------+                +----------------+
                                            |
                                            |
                                            v
                                  Email Notification
```

---

# 🔄 Application Workflow

```text
User
 │
 │ Voice Command
 ▼
Electron UI
 │
 ▼
Electron Main Process
 │
 ├── Store Incident
 │
 ├── Update Database
 │
 └── Execute Python Script
            │
            ▼
      SMTP Server
            │
            ▼
     Recipient Email
```

---

# 💻 Technology Stack

| Category | Technology |
|----------|------------|
| Programming Language | JavaScript |
| Backend Utility | Python |
| Desktop Framework | Electron |
| Database | SQLite |
| Container | Docker |
| Email | SMTP |
| Package Manager | npm |
| Runtime | Node.js |

---

# 📂 Project Structure

```text
AI-Voice-Incident-Response-Assistant/
│
├── emai.py
│
├── Dockerfile
│
├── .gitignore
│
├── .dockerignore
│
├── README.md
│
└── voice-orb/
    │
    └── electron/
        │
        ├── package.json
        ├── package-lock.json
        ├── main.js
        ├── preload.js
        ├── db.js
        ├── index.html
        ├── select.html
        ├── renderer.js
        ├── assets/
        └── node_modules/
```

---

# 📄 Module Description

## Electron

Responsible for

- Desktop UI
- Window management
- IPC communication
- Native APIs

---

## Python

Responsible for

- SMTP connection
- HTML Email generation
- Voice notification
- Alert processing

---

## Database

Responsible for

- Store incidents
- User preferences
- Notification history

---

## Docker

Responsible for

- Environment consistency
- Cross-platform deployment
- Dependency isolation

---

# ⚙️ Installation

## Clone Repository

```bash
git clone https://github.com/Vishwajanek333/AI-Voice-Incident-Response-Assistant-.git

cd AI-Voice-Incident-Response-Assistant-
```

---

## Install Dependencies

```bash
cd voice-orb/electron

npm install
```

---

## Run Electron

```bash
npm start
```

---

## Run Python

```bash
python emai.py
```

---

# 🐳 Docker Deployment

## Build

```bash
docker build -t voice-orb-app .
```

## Run

```bash
docker run \
--rm \
-e DISPLAY=$DISPLAY \
-v /tmp/.X11-unix:/tmp/.X11-unix \
voice-orb-app
```

---

# 📧 Voice Notification

```bash
python emai.py voice success "Voice Alert" true "New Incident Created"
```

---

# 🔒 Security

- SMTP authentication
- Local database storage
- Secure Electron IPC
- Docker container isolation
- Environment-based configuration

---

# ⚠️ Error Handling

The application handles

- SMTP connection failures
- Missing configuration
- Database errors
- Electron runtime errors
- Docker startup failures
- Invalid voice commands

---

# 🚀 Future Enhancements

- AI-powered incident analysis
- OpenAI integration
- Microsoft Teams notification
- Slack integration
- WhatsApp notification
- Real-time dashboard
- Kubernetes deployment
- Authentication system
- Cloud database
- Voice transcription

---

# 🤝 Contributing

1. Fork the repository.
2. Create a new feature branch.
3. Commit your changes.
4. Push to your fork.
5. Open a Pull Request.

---

# 📜 License

This project is released under the MIT License.

---

# 👨‍💻 Author

**Vishwa J**

- GitHub: `https://github.com/Vishwajanek333`
- Repository: `https://github.com/Vishwajanek333/AI-Voice-Incident-Response-Assistant-`

---

<p align="center">
⭐ If you found this project useful, consider giving it a star on GitHub.
</p>
