import mongoose from "mongoose";
import { createApp } from "./app.js";
import { createMongoStore, createDemoStore } from "./data.js";
import Incident from "./models/Incident.js";

const port = Number(process.env.PORT) || 3000;
let store = createDemoStore();

if (process.env.MONGODB_URI) {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    store = createMongoStore(Incident);
    await store.initialize();
    console.info("Connected to MongoDB");
  } catch (error) {
    console.error("MongoDB connection failed; serving demo data instead.", error.message);
  }
}

const app = createApp(store);
app.listen(port, () => {
  console.info(`CloudOps Intelligence API listening on http://localhost:${port}`);
});
