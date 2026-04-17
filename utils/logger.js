import fs from "fs";
import path from "path";
 
const logDir = path.join(process.cwd(), "logging", "logs");
 
// Ensure log directory exists
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true });
}
 
const logFile = path.join(logDir, "app.log");
const errorLogFile = path.join(logDir, "error.log");
 
// Write general logs
export const logger = {
  info: (message) => {
    const log = `[INFO] ${new Date().toISOString()} - ${message}\n`;
    fs.appendFileSync(logFile, log);
  },
  error: (message) => {
    const log = `[ERROR] ${new Date().toISOString()} - ${message}\n`;
    fs.appendFileSync(errorLogFile, log);
  },
};