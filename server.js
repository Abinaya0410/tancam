import express from 'express';
import cors from 'cors';

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// Simulation Data
const bookings = [];
const payments = [];

// APIs
app.post('/api/book-ticket', (req, res) => {
  const { type, source, destination } = req.body;
  const bookingId = `BK-${Math.floor(1000 + Math.random() * 9000)}`;
  const booking = { bookingId, type, source, destination, date: new Date() };
  bookings.push(booking);
  
  setTimeout(() => {
    res.json({ success: true, bookingId, message: `Successfully booked ${type} from ${source} to ${destination}` });
  }, 1000);
});

app.post('/api/pay-bill', (req, res) => {
  const { billType, accountNumber } = req.body;
  const receiptId = `RCP-${Math.floor(10000 + Math.random() * 90000)}`;
  const payment = { receiptId, billType, accountNumber, date: new Date() };
  payments.push(payment);
  
  setTimeout(() => {
    res.json({ success: true, receiptId, amount: (Math.random() * 1000).toFixed(2), message: `Payment for ${billType} successful` });
  }, 1200);
});

app.get('/api/check-balance', (req, res) => {
  const balance = (Math.random() * 50000).toFixed(2);
  
  setTimeout(() => {
    res.json({ success: true, balance, currency: 'INR' });
  }, 800);
});

app.listen(PORT, () => {
  console.log(`Backend server running at http://localhost:${PORT}`);
});
