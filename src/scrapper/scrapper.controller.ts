import { Controller, Get, Post, Query } from '@nestjs/common';
import { ScrapperService } from './scrapper.service';

@Controller('scrapper')
export class ScrapperController {
  constructor(private readonly scrapperService: ScrapperService) {}

  @Get('past')
  async getPastEvents() {
    try {
      const events = await this.scrapperService.scrapeAllCompletedUfcEvents();
      return {
        success: true,
        data: events,
        count: events.length,
        timestamp: new Date(),
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        timestamp: new Date(),
      };
    }
  }

  @Get('upcoming')
  async getUpcomingEvents() {
    try {
      const events = await this.scrapperService.scrapeAllUpcomingUfcEvents();
      return {
        success: true,
        data: events,
        count: events.length,
        timestamp: new Date(),
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        timestamp: new Date(),
      };
    }
  }

  @Get('event-details')
  async getEventDetails(@Query('url') url: string) {
    try {
      if (!url) {
        return {
          success: false,
          error: 'URL parameter is required',
          timestamp: new Date(),
        };
      }

      const eventDetails = await this.scrapperService.scrapeEventDetails(url);
      return {
        success: true,
        data: eventDetails,
        timestamp: new Date(),
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        timestamp: new Date(),
      };
    }
  }
}
