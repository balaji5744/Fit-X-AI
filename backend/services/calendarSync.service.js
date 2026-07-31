/**
 * FitAI Pro Calendar Provider Synchronization Abstraction Layer
 * Supports standard iCal (.ics) export and prepares sync payloads for Google, Apple, and Outlook Calendars.
 */

export const generateIcalFeed = (events = [], user = {}) => {
  let icsLines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//FitAI Pro//AI Fitness Calendar//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${user.name || 'Athlete'} FitAI Workout Schedule`
  ];

  events.forEach((evt, idx) => {
    const dateStr = evt.date ? evt.date.replace(/-/g, '') : new Date().toISOString().replace(/[-:]/g, '').split('T')[0];
    const startTime = evt.startTime || '070000';
    const endTime = evt.endTime || '080000';
    const dtStart = `${dateStr}T${startTime}`;
    const dtEnd = `${dateStr}T${endTime}`;

    icsLines.push(
      'BEGIN:VEVENT',
      `UID:fitai_${evt.id || idx}_${Date.now()}@fitai.pro`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
      `DTSTART:${dtStart}`,
      `DTEND:${dtEnd}`,
      `SUMMARY:🏋️ FitAI: ${evt.workoutTitle || evt.title || 'Workout Session'}`,
      `DESCRIPTION:Goal: ${evt.targetMuscle || 'Full Body'} • Duration: ${evt.durationMinutes || 45} mins. Status: ${evt.status || 'Scheduled'}`,
      `STATUS:${evt.status === 'Completed' ? 'CONFIRMED' : 'TENTATIVE'}`,
      'END:VEVENT'
    );
  });

  icsLines.push('END:VCALENDAR');
  return icsLines.join('\r\n');
};

export const buildExternalCalendarSyncPayload = (provider = 'google', schedule = []) => {
  switch (provider.toLowerCase()) {
    case 'google':
      return {
        provider: 'Google Calendar',
        apiEndpoint: 'https://www.googleapis.com/calendar/v3/calendars/primary/events',
        events: schedule.map((s) => ({
          summary: `🏋️ ${s.workoutTitle}`,
          description: `FitAI Workout • Target: ${s.targetMuscle}`,
          start: { date: s.date },
          end: { date: s.date }
        }))
      };

    case 'apple':
      return {
        provider: 'Apple EventKit',
        events: schedule.map((s) => ({
          title: `🏋️ ${s.workoutTitle}`,
          startDate: s.date,
          endDate: s.date
        }))
      };

    case 'outlook':
      return {
        provider: 'Microsoft Graph API',
        apiEndpoint: 'https://graph.microsoft.com/v1.0/me/events',
        events: schedule.map((s) => ({
          subject: `🏋️ ${s.workoutTitle}`,
          start: { dateTime: `${s.date}T07:00:00`, timeZone: 'UTC' },
          end: { dateTime: `${s.date}T08:00:00`, timeZone: 'UTC' }
        }))
      };

    default:
      return { provider: 'Generic iCal', events: schedule };
  }
};
