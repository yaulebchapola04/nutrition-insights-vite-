import express from 'express';
import cors from 'cors';
import axios from 'axios';

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// AGWAA Proxy endpoint
app.get('/api/agwaa/:country', async (req, res) => {
  try {
    const { country } = req.params;
    const response = await axios.get(`https://www.aagwa.org/${country}/data?p=${country}`, {
      timeout: 15000
    });
    res.json(response.data);
  } catch (error) {
    console.error('AGWAA Proxy Error:', error.message);
    res.status(500).json({ error: 'Failed to fetch AGWAA data' });
  }
});

// FS-COR Proxy endpoint
app.get('/api/fscor/:country', async (req, res) => {
  try {
    const { country } = req.params;
    const response = await axios.get(`https://fs-cor.org/${country}/`, {
      timeout: 15000
    });
    res.json(response.data);
  } catch (error) {
    console.error('FS-COR Proxy Error:', error.message);
    res.status(500).json({ error: 'Failed to fetch FS-COR data' });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Proxy server is running' });
});

app.listen(PORT, () => {
  console.log(`Proxy server running on http://localhost:${PORT}`);
});