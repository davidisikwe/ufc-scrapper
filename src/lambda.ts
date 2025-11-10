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

    // 4. Send data to your Business Logic API
    // We send them as two separate payloads
    // if (completedEvents.length > 0) {
    //   await scrapperService.sendDataToApi({
    //     type: 'completed_events',
    //     data: completedEvents,
    //   });
    // } else {
    //   console.log('No completed events to send.');
    // }

    if (upcomingEvents.length > 0) {
      // Log data shape before sending
      console.log('📊 Data Shape - Upcoming Events:');
      console.log('Total events:', upcomingEvents.length);
      console.log(
        'First event structure:',
        JSON.stringify(upcomingEvents[0], null, 2),
      );

      const payload = {
        type: 'upcoming_events',
        data: upcomingEvents,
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
        upcoming: upcomingEvents.length,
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
