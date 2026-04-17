 
import morgan from "morgan";
import { logger } from "../utils/logger.js";
 
// Custom morgan token for better logging
morgan.token("body", (req) => JSON.stringify(req.body));
 
// Define morgan log format
const morganFormat = ":method :url :status :response-time ms - body: :body";
 
// Save logs using custom logger
const stream = {
  write: (message) => logger.info(message.trim()),
};
 
// Export middleware
export const requestLogger = morgan(morganFormat, { stream });