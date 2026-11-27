export const environment = {
    production: false,
    apiUrl: 'http://localhost:8080',
    // WebSocket endpoint for local development.
    wsUrl: 'http://localhost:8080/chatBox',
    // Keeping auto-login disabled by default for security.
    devAutoLogin: false,
    devUser: {
        email: 'devuser@example.com',
        password: 'devpass'
    }
};
