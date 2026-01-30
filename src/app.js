//ethanchuwa03.25@ichat.sp.edu.sg p2508638 DAAA/FT/1B/04
//////////////////////////////////////////////////////
// INCLUDES
//////////////////////////////////////////////////////
const express = require('express');
const cors = require("cors");
const helmet = require("helmet");

//////////////////////////////////////////////////////
// CREATE APP
//////////////////////////////////////////////////////
const app = express();
// This allows Express to "see through" ngrok to get the real IP
app.set('trust proxy', 1);
//////////////////////////////////////////////////////
// USES
//////////////////////////////////////////////////////
app.use(express.json()); // absolutely needed
app.use(express.urlencoded({ extended: false })); // optional, OK
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        "default-src": ["'self'"],
        "script-src": ["'self'", "https://cdn.jsdelivr.net"],
        "style-src": ["'self'", "https://cdn.jsdelivr.net", "https://fonts.googleapis.com", "'unsafe-inline'"],
        "font-src": ["'self'", "https://fonts.gstatic.com"],
        // ADDED THE CDN HERE to allow .map files and external connections
        "connect-src": ["'self'", "http://localhost:3000", "https://cdn.jsdelivr.net"],
        "img-src": ["'self'", "data:"],
      },
    },
  })
);
app.use(cors());

//////////////////////////////////////////////////////
// SETUP ROUTES
//////////////////////////////////////////////////////
const mainRoutes = require('./routes/mainRoutes');
const jwtBcryptRoutes = require('./routes/jwtBcryptRoutes');
const forumRoutes = require('./routes/forumRoutes');

app.use("/", mainRoutes);
app.use("/auth", jwtBcryptRoutes); 
app.use("/api/forum", forumRoutes);

//////////////////////////////////////////////////////
// SETUP STATIC FILES
//////////////////////////////////////////////////////
app.use("/", express.static('public'));

//////////////////////////////////////////////////////
// EXPORT APP
//////////////////////////////////////////////////////
module.exports = app;