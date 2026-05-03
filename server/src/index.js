require('dotenv').config();
const express = require('express');
const cors = require('cors');

const dataRouter = require('./routes/data');
const chatRouter = require('./routes/chat');

const app = express();

app.use(cors());
app.use(express.json());

app.use((req, _res, next) => {
  console.log(`[REQ] ${req.method} ${req.path} — body: ${JSON.stringify(req.body)}`);
  next();
});

app.get('/', (_req, res) => res.json({ status: 'ok', service: 'Planty Server' }));

app.use('/data', dataRouter);
app.use('/chat', chatRouter);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Planty Server running on port ${PORT}`));
