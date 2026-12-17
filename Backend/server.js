import express from "express";
import "dotenv/config";
import routes from "./src/routes/userRoute.js";
import cors from "cors";
import cookieParser from "cookie-parser";
import paymentRoutes from "./src/routes/payment.js";

const app = express();

const allowedOrigins = [
  process.env.CLIENT_URL,
  process.env.PRODUCTION_CLIENT_URL,
];

// CORS Configuration
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  }),
);

// Middlewares
app.use(express.json());
app.use(cookieParser());

// Routes
app.use("/api", routes);
app.use("/api/payment", paymentRoutes);

// Server
app.listen(process.env.PORT, () =>
  console.log(`Server is Running ${process.env.PORT}`),
);
