const router = require('express').Router();
const { google } = require('googleapis');

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;

const oauth2Client = new google.auth.OAuth2(
  GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET,
  'postmessage'
);

// Denna fungerar redan!
router.post('/create-tokens', async (req, res, next) => {
  try {
    const { code } = req.body;
    const { tokens } = await oauth2Client.getToken(code);
    oauth2Client.setCredentials(tokens);
    res.send({ message: 'Inloggning lyckades!', tokens });
  } catch (error) {
    next(error);
  }
});

// Denna orsakade troligen 404 för att / saknades eller koden var tom
router.post('/create-event', async (req, res, next) => {
  try {
    const { summary, description, location, startDateTime, endDateTime } = req.body;

    const calendar = google.calendar({ version: 'v3', auth: oauth2Client });
    
    const response = await calendar.events.insert({
      calendarId: 'primary',
      requestBody: {
        summary,
        description,
        location,
        start: {
          dateTime: new Date(startDateTime).toISOString(),
          timeZone: 'Europe/Stockholm',
        },
        end: {
          dateTime: new Date(endDateTime).toISOString(),
          timeZone: 'Europe/Stockholm',
        },
      },
    });

    res.send({ message: 'Event skapat!', event: response.data });
  } catch (error) {
    console.error("Calendar Error:", error);
    res.status(500).send(error);
  }
});

module.exports = router;