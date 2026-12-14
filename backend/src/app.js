import express from "express";
import apiRoutes from "./routes/index.js";
import notFoundHandler from './middlewares/notFound.middleware.js';
import errorHandler from './middlewares/error.middleware.js';
import openApiDocument from "./docs/openapi.js";

const app = express();

app.use(express.json());

app.get("/api-docs/openapi.json", (req, res) => res.json(openApiDocument));
app.get("/api-docs", (req, res) => {
  res.type("html").send(`<!doctype html>
<html lang="fr">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>GeoAssist API — Swagger UI</title>
    <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css" />
  </head>
  <body>
    <div id="swagger-ui"></div>
    <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
    <script>SwaggerUIBundle({ url: "/api-docs/openapi.json", dom_id: "#swagger-ui" });</script>
  </body>
</html>`);
});

app.use("/api", apiRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
