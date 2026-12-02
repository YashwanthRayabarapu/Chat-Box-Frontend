# Chat frontend run configurations

## Local development

Install the locked dependencies with `npm ci`, then run `npm start` (or `npm run start:dev`). The app uses `http://localhost:8080` for REST and SockJS and serves at `http://localhost:4200`.

```powershell
npm ci
npm run start:dev
```

## Production/server build

```powershell
npm ci
npm run build:prod
```

Deploy the generated browser files from `dist/chat-box-frontend/browser` behind HTTPS. Production uses the current page origin for REST and SockJS. Route API requests and `/chatBox/**` to the backend through the same public origin; this also allows the secure authentication cookie to be sent without cross-site cookie configuration. Set the backend `CORS_ALLOWED_ORIGINS` to the deployed frontend origin.

`npm run start:prod` is for serving the production Angular configuration locally; production deployments should serve the production build output.
