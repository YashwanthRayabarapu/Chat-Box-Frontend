const appOrigin = typeof window !== 'undefined' ? window.location.origin : '';

export const environment = {
    production: true,
    // Serve the API and SockJS endpoint through the same HTTPS origin/reverse proxy.
    apiUrl: appOrigin,
    wsUrl: `${appOrigin}/chatBox`,
    devAutoLogin: false,
    devUser: {
        email: '',
        password: ''
    }
};
