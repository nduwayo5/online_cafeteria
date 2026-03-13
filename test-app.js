const fs = require('fs');

const code = fs.readFileSync('src/main/resources/static/app.js', 'utf-8');

// Mock browser globals
global.window = {};
global.localStorage = {
    getItem: () => null,
    setItem: () => { }
};
global.document = {
    getElementById: (id) => ({
        classList: { toggle: () => { }, add: () => { }, remove: () => { } },
        innerText: '',
        value: 'test'
    }),
    querySelectorAll: () => [],
    body: { classList: { add: () => { } } }
};
global.alert = console.log;

try {
    eval(code);
    console.log('App initialized successfully.');
    console.log('app object:', typeof global.window.app);
} catch (e) {
    console.error('CRITICAL ERROR DURING INIT:', e);
}
