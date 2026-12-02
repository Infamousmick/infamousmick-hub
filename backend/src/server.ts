import "dotenv/config";
import pc from "picocolors";
import app from "./app";

const PORT = process.env.PORT || 5000;

const initServer = async (): Promise<void> => {
  app.listen(PORT, () => {
    console.log(
      pc.green(`Server running on http://localhost:${pc.yellow(PORT)}`),
    );
  });
};

initServer();
