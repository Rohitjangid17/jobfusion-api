import connectDatabase from "./config/database.ts";
import { validateEnvironment } from "./config/env.ts";
import app from "./main.ts";
import { PORT } from "./shared/constants/index.ts";

const startServer = async (): Promise<void> => {
  try {
    validateEnvironment();
    await connectDatabase();

    const server = app.listen(PORT, () => {
      console.log(`JobFusion API running at http://localhost:${PORT}`);
    });

    server.on("error", (error) => {
      console.error("Failed to start JobFusion API:", error);
      process.exit(1);
    });
  } catch (error) {
    console.error("Failed to start JobFusion API:", error);
    process.exit(1);
  }
};

void startServer();
