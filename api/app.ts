import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import spotifyRoute from './routes/spotifyRoute.ts'

const app: express.Application = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(express.static("public"));
app.use('/api/spot', spotifyRoute);

app.get('/api/health', async (req, res) => {
  try {
    res.status(200).json({
      status: 'healthy',
      database: 'connected',
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    const errorValue: string | number =
      error instanceof Error
        ? error.message
        : typeof error === 'number' || typeof error === 'string'
          ? error
          : String(error)

    res.status(500).json({
      status: 'unhealthy',
      database: 'disconnected',
      error: errorValue,
      timestamp: new Date().toISOString()
    })
  }
})

app.use("/api", (req, res, next) => {
    const error = new Error("Not found");
    (error as Error & { status: number }).status = 404;
    next(error);
})

export default app;