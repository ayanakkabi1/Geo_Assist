import express from "express";
import apiRoutes from "./routes/index.js";
import notFoundHandler from './middlewares/notFound.middleware.js';
import errorHandler from './middlewares/error.middleware.js';

const app = express();

app.use(express.json());

app.use("/api", apiRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;