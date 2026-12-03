import pc from "picocolors";
import { env } from "./config/env";
import { connectDB } from "./config/db";
import app from "./app";

const initServer = async (): Promise<void> => {
  await connectDB();
  app.listen(env.PORT, () => {
    console.log(
      pc.green(
        `Server running in ${pc.cyan(env.NODE_ENV)} mode on http://localhost:${pc.yellow(env.PORT)}`,
      ),
    );
  });
};

initServer();
