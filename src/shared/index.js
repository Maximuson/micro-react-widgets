// Import everything in shared folder (recursive)
const context = require.context('.', true, /\.(js|jsx|css)$/);
context.keys().forEach(context);
