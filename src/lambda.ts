import { AppModule } from './app.module';
import { ScrapperService } from './scrapper/scrapper.service';
import { NestFactory } from '@nestjs/core';

// This is the main AWS Lambda handler
export const handler = async (event, context) => {
  console.log('--- Starting Daily UFC Scrape ---');
  let app;
  try {
    // 1. Create a standalone NestJS application context
    // This initializes all your services without starting a web server
    app = await NestFactory.createApplicationContext(AppModule);

    // 2. Get the ScrapperService from the Nest context
    const scrapperService = app.get(ScrapperService);

    // 3. Run your scrape jobs
    // console.log('Scraping completed events...');
    // const completedEvents = await scrapperService.scrapeAllCompletedUfcEvents();

    console.log('Scraping upcoming events...');
    const upcomingEvents = await scrapperService.scrapeAllUpcomingUfcEvents();

    // 4. Scrape event details for each upcoming event
    const eventsWithDetails: Array<{
      name: string;
      date: string;
      location: string;
      eventUrl: string;
      fights: any[];
    }> = [];

    if (upcomingEvents.length > 0) {
      console.log(
        `Scraping details for ${upcomingEvents.length} upcoming events...`,
      );

      for (let i = 0; i < upcomingEvents.length; i++) {
        const event = upcomingEvents[i];
        console.log(
          `[${i + 1}/${upcomingEvents.length}] Scraping details for: ${event.name}`,
        );

        try {
          const eventDetails = await scrapperService.scrapeEventDetails(
            event.eventUrl,
          );

          // Merge event basic info with detailed fight information
          eventsWithDetails.push({
            name: event.name,
            date: event.date,
            location: event.location,
            eventUrl: event.eventUrl,
            fights: eventDetails.fights, // Add fight details
          });

          console.log(
            `✅ Scraped ${eventDetails.fights.length} fights for ${event.name}`,
          );
        } catch (error) {
          console.error(
            `❌ Failed to scrape details for ${event.name}:`,
            error.message,
          );
          // Still include the event without fight details
          eventsWithDetails.push({
            name: event.name,
            date: event.date,
            location: event.location,
            eventUrl: event.eventUrl,
            fights: [], // Empty fights array if scraping failed
          });
        }
      }

      // 5. Send data to your Business Logic API
      // Log data shape before sending
      console.log('📊 Data Shape - Upcoming Events with Details:');
      console.log('Total events:', eventsWithDetails.length);
      if (eventsWithDetails.length > 0) {
        console.log(
          'First event structure:',
          JSON.stringify(eventsWithDetails[0], null, 2),
        );
      }

      const payload = {
        type: 'upcoming_events',
        data: eventsWithDetails,
      };
      console.log('📦 Payload structure:', JSON.stringify(payload, null, 2));

      await scrapperService.sendDataToApi(payload);
    } else {
      console.log('No upcoming events to send.');
    }

    console.log('--- Scrape and Send Successful ---');
    return {
      statusCode: 200,
      body: JSON.stringify({
        message: 'Scrape successful',
        // completed: completedEvents.length,
        upcoming: eventsWithDetails.length,
        eventsWithFightDetails: eventsWithDetails.filter(
          (e) => e.fights.length > 0,
        ).length,
      }),
    };
  } catch (error) {
    console.error('--- Scrape Failed ---', error);
    return {
      statusCode: 500,
      body: JSON.stringify({
        message: 'Scrape failed',
        error: error.message,
      }),
    };
  } finally {
    // 5. Always close the app context
    if (app) {
      await app.close();
    }
    console.log('--- Handler finished ---');
  }
};
