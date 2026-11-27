
import express from "express";
import cors from "cors";
import sequelize from "./config/db.js";
import "./models/index.js";
import seedCategories from "./seeders/seedCategories.js";
import seedSettings from "./seeders/seedSettings.js";
import transactionRoutes from "./routes/transactionRoutes.js";
import balanceRoutes from "./routes/balanceRoutes.js";
import summaryRoutes from "./routes/summaryRoutes.js";
import budgetRoutes from "./routes/budgetRoutes.js";
import alertRoutes from "./routes/alertRoutes.js";
import affordabilityRoutes from "./routes/affordabilityRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";
import conversationRoutes from "./routes/conversationRoutes.js";

const app = express();

const PORT = 5000;


app.use(cors({
  origin: "http://localhost:5173",
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));
app.use(express.json());
app.use("/api/transactions/summary", summaryRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api/balance", balanceRoutes);
app.use("/api/budgets", budgetRoutes);
app.use("/api/alerts", alertRoutes);
app.use("/api/affordability", affordabilityRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/ai/conversations", conversationRoutes);

app.get("/", (req, res) => {
  res.send("Personal Finance Assistant Backend is running!");
});

app.post("/test", (req, res) => {
  res.json({
    message: "Data received successfully",
    data: req.body
  });
});

async function startServer() {
  try {
    await sequelize.authenticate();

    console.log("Database connected successfully");

    await sequelize.sync();

    console.log("Database synchronized successfully");

    await seedCategories();
    await seedSettings();   

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Unable to start server:", error);
    process.exit(1);
  }
}

startServer();
