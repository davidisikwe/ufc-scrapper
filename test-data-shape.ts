/**
 * Test script to see the exact data shape that will be sent to your API
 *
 * Run this locally to see what data structure Lambda will send:
 * npx ts-node test-data-shape.ts
 */

import { NestFactory } from '@nestjs/core';
import { AppModule } from './src/app.module';
import { ScrapperService } from './src/scrapper/scrapper.service';

async function testDataShape() {
  console.log('=== Testing Data Shape ===\n');

  const app = await NestFactory.createApplicationContext(AppModule);
  const scrapperService = app.get(ScrapperService);

  try {
    // Test upcoming events (what Lambda currently uses)
    console.log('1. Testing Upcoming Events...\n');
    const upcomingEvents = await scrapperService.scrapeAllUpcomingUfcEvents();

    console.log('📊 Upcoming Events Data Shape:');
    console.log('Total events:', upcomingEvents.length);
    console.log('\n📋 First Event Structure:');
    if (upcomingEvents.length > 0) {
      console.log(JSON.stringify(upcomingEvents[0], null, 2));
    }

    console.log('\n📦 Payload that will be sent to API:');
    const upcomingPayload = {
      type: 'upcoming_events',
      data: upcomingEvents,
    };
    console.log(JSON.stringify(upcomingPayload, null, 2));

    // Test completed events (commented out in lambda.ts)
    console.log('\n\n2. Testing Completed Events...\n');
    const completedEvents = await scrapperService.scrapeAllCompletedUfcEvents();

    console.log('📊 Completed Events Data Shape:');
    console.log('Total events:', completedEvents.length);
    console.log('\n📋 First Event Structure:');
    if (completedEvents.length > 0) {
      console.log(JSON.stringify(completedEvents[0], null, 2));
    }

    console.log('\n📦 Payload that will be sent to API:');
    const completedPayload = {
      type: 'completed_events',
      data: completedEvents,
    };
    console.log(JSON.stringify(completedPayload, null, 2));

    console.log('\n\n✅ Data shape test complete!');
    console.log('\n📝 Summary:');
    console.log('- Each event has: name, date, location, eventUrl');
    console.log('- Payload structure: { type: string, data: Event[] }');
    console.log('- Events array contains objects with the structure above');
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await app.close();
  }
}

testDataShape();
