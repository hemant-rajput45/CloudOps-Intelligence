import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createDemoStore } from "./data.js";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const incidentStatuses = new Set(["open", "investigating", "resolved"]);

export function createApp(store = createDemoStore()) {
  const app = express();
  app.use(express.json({ limit: "16kb" }));

  app.get("/api/health", (_request, response) => response.json({ status: "ok" }));
  app.get("/api/overview", async (_request, response, next) => {
    try {
      response.json(await store.getOverview());
    } catch (error) {
      next(error);
    }
  });
  app.get("/api/incidents", async (_request, response, next) => {
    try {
      response.json(await store.listIncidents());
    } catch (error) {
      next(error);
    }
  });
  app.patch("/api/incidents/:id", async (request, response, next) => {
    if (!incidentStatuses.has(request.body?.status)) {
      return response.status(400).json({ error: "status must be open, investigating, or resolved" });
    }

    try {
      const incident = await store.updateIncident(request.params.id, request.body.status);
      if (!incident) return response.status(404).json({ error: "Incident not found" });
      response.json(incident);
    } catch (error) {
      next(error);
    }
  });
  app.get("/api/costs", async (_request, response, next) => {
    try {
      const { costs } = await store.getOverview();
      response.json(costs);
    } catch (error) {
      next(error);
    }
  });
  app.get("/api/observability", async (_request, response, next) => {
    try {
      const { observability } = await store.getOverview();
      response.json(observability);
    } catch (error) {
      next(error);
    }
  });
  app.get("/api/security", async (_request, response, next) => {
    try {
      const { security } = await store.getOverview();
      response.json(security);
    } catch (error) {
      next(error);
    }
  });
  app.get("/api/notifications", async (_request, response, next) => {
    try {
      const { notifications } = await store.getOverview();
      response.json(notifications);
    } catch (error) {
      next(error);
    }
  });
  app.patch("/api/notifications/:id/read", async (request, response, next) => {
    try {
      const notification = await store.markNotificationRead(request.params.id);
      if (!notification) return response.status(404).json({ error: "Notification not found" });
      response.json(notification);
    } catch (error) {
      next(error);
    }
  });

  app.use("/api", (_request, response) => response.status(404).json({ error: "Not found" }));
  app.use(express.static(path.join(root, "dist")));
  app.get(/.*/, (_request, response, next) => {
    response.sendFile(path.join(root, "dist", "index.html"), (error) => {
      if (error) next();
    });
  });
  app.use((error, _request, response, _next) => {
    console.error(error);
    response.status(500).json({ error: "Internal server error" });
  });

  return app;
}
