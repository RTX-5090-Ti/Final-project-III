import "dotenv/config";
import app from "./app.js";
import { connectDB } from "./config/db.js";

const PORT = process.env.PORT || 5001;

(async () => {
  // Kết nối DB trước khi mở server
  await connectDB();

  app.listen(PORT, () => {
    console.log(`✅ API chạy tại http://localhost:${PORT}`);
  });
})();
