import app from './app.js';
import { ENV } from './config/env.js';

const PORT = parseInt(ENV.PORT, 10) || 5000;

app.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(`🚀 Mini ERP + CRM Portal Backend Running!`);
  console.log(`🌐 Server Port: http://localhost:${PORT}`);
  console.log(`📋 Health Check: http://localhost:${PORT}/api/health`);
  console.log(`🔧 Environment: ${ENV.NODE_ENV}`);
  console.log(`=======================================================`);
});
