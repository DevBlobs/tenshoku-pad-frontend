# Tenshoku Pad

A privacy-first, open-source job application tracker. End-to-end encrypted, ad-free, and built for workers -- not recruiters.

## Prerequisites

- Node.js 20+
- npm

## Getting Started

```bash
git clone https://github.com/DevBlobs/tenshoku-pad.git
cd tenshoku-pad
npm install
cp .env.example .env
# Edit .env with your values
npm run dev
```

This frontend requires a separate backend API. See [Environment Variables](#environment-variables) for configuration.

## Environment Variables

| Variable | Description | Default |
|---|---|---|
| `VITE_API_BASE_URL` | Backend API base URL | `http://localhost:8080` |
| `VITE_WORKOS_CLIENT_ID` | WorkOS client ID ([dashboard](https://dashboard.workos.com)) | — |
| `VITE_WORKOS_REDIRECT_URI` | Auth redirect URI | `http://localhost:5173` |
| `VITE_WORKOS_DEV_MODE` | Client-only SPA auth mode | `true` |

## Commands

| Command | Description |
|---|---|
| `npm run dev` | Start dev server with HMR |
| `npm run build` | TypeScript check + production build |
| `npm run lint` | Run ESLint |

## Architecture

[Feature-Sliced Design](https://feature-sliced.design/) with these layers:

- `app/` -- Providers, routing
- `pages/` -- Route-level page components
- `widgets/` -- Composed UI blocks
- `features/` -- User-facing interactions
- `entities/` -- Domain models
- `shared/` -- UI components, API client, utilities

## License

[GNU AGPLv3](LICENSE). If you modify and run this software over a network, you must provide the source code of your modifications.

---

Built with care by [Dmitry Malyshev](https://buymeacoffee.com/devblobs)
