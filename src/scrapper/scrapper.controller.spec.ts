import { Test, TestingModule } from '@nestjs/testing';
import { ScrapperController } from './scrapper.controller';
import { ScrapperService } from './scrapper.service';

describe('ScrapperController', () => {
  let controller: ScrapperController;
  let service: ScrapperService;

  const mockScrapperService = {
    scrapeAllCompletedUfcEvents: jest.fn(),
    scrapeAllUpcomingUfcEvents: jest.fn(),
    scrapeEventDetails: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ScrapperController],
      providers: [
        {
          provide: ScrapperService,
          useValue: mockScrapperService,
        },
      ],
    }).compile();

    controller = module.get<ScrapperController>(ScrapperController);
    service = module.get<ScrapperService>(ScrapperService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getPastEvents', () => {
    it('should return success response with past events', async () => {
      const mockEvents = [{ name: 'UFC Fight Night', date: '2025-10-25' }];
      mockScrapperService.scrapeAllCompletedUfcEvents.mockResolvedValue(
        mockEvents,
      );

      const result = await controller.getPastEvents();

      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockEvents);
      expect(result.count).toBe(mockEvents.length);
      expect(result.timestamp).toBeInstanceOf(Date);
    });

    it('should return error response when scraping fails', async () => {
      mockScrapperService.scrapeAllCompletedUfcEvents.mockRejectedValue(
        new Error('Scraping failed'),
      );

      const result = await controller.getPastEvents();

      expect(result.success).toBe(false);
      expect(result.error).toBe('Scraping failed');
    });
  });

  describe('getUpcomingEvents', () => {
    it('should return success response with upcoming events', async () => {
      const mockEvents = [{ name: 'UFC 300', date: '2025-11-01' }];
      mockScrapperService.scrapeAllUpcomingUfcEvents.mockResolvedValue(
        mockEvents,
      );

      const result = await controller.getUpcomingEvents();

      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockEvents);
      expect(result.count).toBe(mockEvents.length);
    });

    it('should return error response when scraping fails', async () => {
      mockScrapperService.scrapeAllUpcomingUfcEvents.mockRejectedValue(
        new Error('Network error'),
      );

      const result = await controller.getUpcomingEvents();

      expect(result.success).toBe(false);
      expect(result.error).toBe('Network error');
    });
  });

  describe('getEventDetails', () => {
    it('should return event details for valid URL', async () => {
      const mockUrl = 'http://ufcstats.com/event-details/123';
      const mockDetails = { eventName: 'UFC Fight Night', fights: [] };
      mockScrapperService.scrapeEventDetails.mockResolvedValue(mockDetails);

      const result = await controller.getEventDetails(mockUrl);

      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockDetails);
      expect(service.scrapeEventDetails).toHaveBeenCalledWith(mockUrl);
    });

    it('should return error when URL is missing', async () => {
      const result = await controller.getEventDetails('');

      expect(result.success).toBe(false);
      expect(result.error).toBe('URL parameter is required');
      expect(service.scrapeEventDetails).not.toHaveBeenCalled();
    });

    it('should return error when scraping fails', async () => {
      const mockUrl = 'http://ufcstats.com/event-details/123';
      mockScrapperService.scrapeEventDetails.mockRejectedValue(
        new Error('Invalid event'),
      );

      const result = await controller.getEventDetails(mockUrl);

      expect(result.success).toBe(false);
      expect(result.error).toBe('Invalid event');
    });
  });
});
