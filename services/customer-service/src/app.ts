import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import dotenv from 'dotenv';
import routes from './routes/customer.routes';

dotenv.config();
const app = express();
app.use(cors({ origin: '*', allowedHeaders: ['Content-Type','Authorization'] }));
app.use(express.json());
app.use(morgan('dev'));

app.use('/', routes);

const port = Number(process.env.PORT || 9003);
app.listen(port, () => console.log(`Customer Service on :${port}`));

