require('dotenv').config();

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled rejection:', reason);
});

const app = require('./src/app');
const { connectDB } = require('./src/config/db');

const requiredEnvVars = ['GEMINI_API_KEY', 'MONGO_URI', 'PORT'];
for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    console.error(`Missing required env var: ${envVar}`);
    process.exit(1);
  }
}

connectDB();

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
