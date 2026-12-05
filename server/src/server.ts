import app from "./app";
import { env } from "./config/env";

const PORT = env.PORT || 3003;

const server = app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

// Handle unexpected server errors
server.on("error", (error) => {
  console.error("Server error:", error);
  process.exit(1);
});