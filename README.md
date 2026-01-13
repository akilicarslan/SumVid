# SumVid 🎥✨

SumVid is an intelligent video analysis platform that leverages advanced AI to summarize, analyze, and enable interactive Q&A for video content. Built as a monorepo, it combines a robust Node.js backend with a sleek React Native mobile experience.

---

## 🎓 Master Thesis Abstract

> This research introduces **SumVid**, a mobile application designed to make video content in different languages easily interactable and consumable by machine learning text, using the latest developments in artificial intelligence, especially Google Gemini’s vision analysis power and ease of use of mobile applications.
>
> There are many factors that limit video accessibility, including language barrier, length of video content, and complexity of video producer methods. SumVid overcomes these limitations by directly analyzing video content using machine learning algorithms and understanding video elements, allowing users to interact with the video through natural language queries in multiple languages, including English, Turkish, Chinese, Russian, German, and French.
>
> This project demonstrates the potential to transform video learning, cross-cultural communication, and accessibility for diverse audiences. The evaluation focuses on the time saved by video processing and the effectiveness of the interactive chat system. The results suggest that SumVid can be an essential tool for enabling individuals to engage with video content in a more meaningful and accessible way.

---

## 🚀 Features

-   **AI Video Analysis**: Powered by Google's Gemini 1.5 Flash model (Vertex AI) to understand video content deeply.
-   **Interactive Q&A**: Chat with your videos! Ask questions about specific events, visual details, or audio content.
-   **Video Summarization**: Get instant summaries of long videos without watching the whole thing.
-   **YouTube Integration**: Seamlessly fetch and process videos directly from YouTube URLs.
-   **Conversation History**: Save your chat sessions and review past insights.
-   **Secure Authentication**: Fully integrated user management via Clerk.

---

## 🛠 Tech Stack

### Monorepo
-   **TurboRepo**: High-performance build system for JavaScript/TypeScript monorepos.
-   **npm Workspaces**: Native dependency management.

### Backend (`@sumvid/backend`)
-   **Runtime**: Node.js & Express
-   **Database**: PostgreSQL (hosted on Neon) with **Prisma ORM**.
-   **AI & ML**: Google Vertex AI (Gemini 1.5 Flash).
-   **Cloud Storage**: Google Cloud Storage (GCS).
-   **Documentation**: Swagger / OpenAPI.
-   **Utilities**: `winston` for logging.

### Mobile (`@sumvid/mobile`)
-   **Framework**: React Native with **Expo**.
-   **Styling**: NativeWind (Tailwind CSS for React Native).
-   **Navigation**: Expo Router.
-   **Video Player**: `react-native-youtube-iframe`.
-   **Animations**: Lottie React Native.

---

## 📂 Project Structure

```bash
SumVid/
├── apps/
│   ├── backend/         # Express.js API & AI Logic
│   └── mobile/          # Expo / React Native App
├── packages/            # Shared configuration (future expansion)
├── package.json         # Root configuration
└── turbo.json           # Build pipeline definitions
```

---

## ⚡ Getting Started

### Prerequisites
-   Node.js (v20+ recommended)
-   npm or yarn
-   PostgreSQL Database (or Neon account)
-   Google Cloud Platform Project (enabled Vertex AI & Storage)
-   Clerk Account (for Auth)

### Installation

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/your-username/SumVid.git
    cd SumVid
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```
    *This installs dependencies for the root, backend, and mobile apps concurrently.*

3.  **Environment Setup:**

    *   **Backend:** Create `apps/backend/.env`
        ```properties
        PORT=3000
        NODE_ENV=development
        DATABASE_URL="postgresql://..."
        NEON_DATABASE_URL="postgresql://..."
        GOOGLE_PROJECT_ID="your-project-id"
        GOOGLE_LOCATION="us-central1"
        GOOGLE_STORAGE_BUCKET="your-bucket-name"
        JWT_SECRET="your-secret"
        CLERK_PUBLISHABLE_KEY="..."
        CLERK_SECRET_KEY="..."
        ```

    *   **Mobile:** Create `apps/mobile/.env` (if required by your config) or ensure `app.json`/`eas.json` has the correct Clerk keys.

4.  **Database Migration:**
    ```bash
    cd apps/backend
    npx prisma migrate dev
    cd ../..
    ```

### Running the Project

You can run the entire stack from the root directory using Turbo:

```bash
npm run dev
```

Or run individual parts:

-   **Backend only:**
    ```bash
    npm run dev -w @sumvid/backend
    ```
-   **Mobile only:**
    ```bash
    npm run dev -w @sumvid/mobile
    ```

---

## 📖 API Documentation

Once the backend is running, full API documentation is available via Swagger UI:
-   **URL:** `http://localhost:3000/api-docs`

---

## 🛡 License

This project is licensed under the MIT License.
