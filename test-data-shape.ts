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
    // Test upcoming events with details (what Lambda currently uses)
    console.log('1. Testing Upcoming Events with Details...\n');
    const upcomingEvents = await scrapperService.scrapeAllUpcomingUfcEvents();

    console.log('📊 Upcoming Events (Basic):');
    console.log('Total events:', upcomingEvents.length);
    
    // Test scraping event details for first event
    if (upcomingEvents.length > 0) {
      const firstEvent = upcomingEvents[0];
      console.log(`\n🔍 Scraping details for: ${firstEvent.name}`);
      console.log(`Event URL: ${firstEvent.eventUrl}`);
      
      try {
        const eventDetails = await scrapperService.scrapeEventDetails(firstEvent.eventUrl);
        
        // Merge to show final structure
        const eventWithDetails = {
          name: firstEvent.name,
          date: firstEvent.date,
          location: firstEvent.location,
          eventUrl: firstEvent.eventUrl,
          fights: eventDetails.fights,
        };
        
        console.log('\n📋 Event with Details Structure:');
        console.log(JSON.stringify(eventWithDetails, null, 2));
        console.log(`\n📊 Fights found: ${eventDetails.fights.length}`);
        if (eventDetails.fights.length > 0) {
          console.log('\n📋 First Fight Structure:');
          console.log(JSON.stringify(eventDetails.fights[0], null, 2));
        }
      } catch (error) {
        console.log(`⚠️  Could not scrape details: ${error.message}`);
        console.log('\n📋 Basic Event Structure (without details):');
        console.log(JSON.stringify(firstEvent, null, 2));
      }
    }

    console.log('\n📦 Payload that will be sent to API:');
    console.log('(Each event will have a "fights" array with fight details)');
    const upcomingPayload = {
      type: 'upcoming_events',
      data: upcomingEvents.map(e => ({
        ...e,
        fights: [], // Will be populated in Lambda
      })),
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
    console.log('- Each event has: name, date, location, eventUrl, fights[]');
    console.log('- Payload structure: { type: string, data: Event[] }');
    console.log('- Each event includes a "fights" array with detailed fight information');
    console.log('- Fight details include: fighters, winner, stats, method, round, time, bonuses');
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await app.close();
  }
}

testDataShape();
