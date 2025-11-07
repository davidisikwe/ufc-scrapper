import { Test, TestingModule } from '@nestjs/testing';
import { ScrapperService } from './scrapper.service';
import { HttpService } from '@nestjs/axios';

// Prevent real timeouts/delays
jest.spyOn(global, 'setTimeout').mockImplementation((cb: any) => {
  cb();
  return {} as any;
});

// Mock HttpService - defined outside describe so it's accessible to all tests
const mockHttpService = {
  axiosRef: {
    get: jest.fn(),
    post: jest.fn(),
  },
};

describe('ScrapperService', () => {
  let service: ScrapperService;
  let httpService: HttpService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ScrapperService,
        {
          provide: HttpService,
          useValue: mockHttpService,
        },
      ],
    }).compile();

    service = module.get<ScrapperService>(ScrapperService);
    httpService = module.get<HttpService>(HttpService);
  });

  afterEach(() => {
    jest.clearAllMocks();
    // Reset mock functions
    mockHttpService.axiosRef.get.mockReset();
    mockHttpService.axiosRef.post.mockReset();
  });

  // ✅ 1. Working test (unchanged)
  describe('scrapeAllCompletedUfcEvents', () => {
    it('should retry 3 times and throw error when httpService fails', async () => {
      mockHttpService.axiosRef.get.mockRejectedValue(
        new Error('Network error'),
      );

      await expect(service.scrapeAllCompletedUfcEvents()).rejects.toThrow(
        'Failed after 3 attempts',
      );

      expect(mockHttpService.axiosRef.get).toHaveBeenCalledTimes(3);
    }, 10000);
  });

  // ✅ 2. New fixed test that now PASSES with real cheerio
  it('should successfully scrape completed UFC events', async () => {
    const mockHtml = `
      <table>
        <tr class="b-statistics__table-row">
          <td class="b-statistics__table-col">
            <i class="b-statistics__table-content">
              <a href="http://ufcstats.com/event-details/7956f026e2672c47" class="b-link b-link_style_black">
                UFC 321: Aspinall vs. Gane
              </a>
              <span class="b-statistics__date">
                October 25, 2025
              </span>
            </i>
          </td>
          <td class="b-statistics__table-col b-statistics__table-col_style_big-top-padding">
            Abu Dhabi, Abu Dhabi, United Arab Emirates
          </td>
        </tr>
      </table>
    `;

    mockHttpService.axiosRef.get.mockResolvedValueOnce({ data: mockHtml });

    const result = await service.scrapeAllCompletedUfcEvents();

    expect(result).toEqual([
      {
        name: 'UFC 321: Aspinall vs. Gane',
        date: 'October 25, 2025',
        location: 'Abu Dhabi, Abu Dhabi, United Arab Emirates',
        eventUrl: 'http://ufcstats.com/event-details/7956f026e2672c47',
      },
    ]);
  });

  // ✅ 3. Add one for upcoming events
  it('should successfully scrape upcoming UFC events', async () => {
    const mockHtml = `
      <table>
        <tr class="b-statistics__table-row">
          <td class="b-statistics__table-col">
            <i class="b-statistics__table-content">
              <a href="http://ufcstats.com/event-details/8944a0f9b2f0ce6d" class="b-link b-link_style_black">
                UFC 322: Pereira vs. Ankalaev
              </a>
              <span class="b-statistics__date">
                November 15, 2025
              </span>
            </i>
          </td>
          <td class="b-statistics__table-col b-statistics__table-col_style_big-top-padding">
            New York, New York, USA
          </td>
        </tr>
      </table>
    `;

    mockHttpService.axiosRef.get.mockResolvedValueOnce({ data: mockHtml });

    const result = await service.scrapeAllUpcomingUfcEvents();

    expect(result).toEqual([
      {
        name: 'UFC 322: Pereira vs. Ankalaev',
        date: 'November 15, 2025',
        location: 'New York, New York, USA',
        eventUrl: 'http://ufcstats.com/event-details/8944a0f9b2f0ce6d',
      },
    ]);
  });

  // ✅ 4. Existing retry test for scrapeEventDetails (unchanged)
  describe('scrapeEventDetails', () => {
    it('should throw error after 3 failed attempts', async () => {
      mockHttpService.axiosRef.get.mockRejectedValue(
        new Error('Request failed'),
      );

      await expect(
        service.scrapeEventDetails(
          'http://ufcstats.com/event-details/8944a0f9b2f0ce6d',
        ),
      ).rejects.toThrow('Failed after 3 attempts');

      expect(mockHttpService.axiosRef.get).toHaveBeenCalledTimes(3);
    }, 10000);
  });

  // ✅ 5. Example working test for scrapeEventDetails with simple mock
  it('should successfully scrape event details', async () => {
    const mockHtml = `
      <div class="b-content__title-highlight">UFC 321: Aspinall vs. Gane</div>
      <ul class="b-list__box-list">
        <li class="b-list__box-list-item"><span class="b-list__box-item-title">Date:</span> October 25, 2025</li>
        <li class="b-list__box-list-item"><span class="b-list__box-item-title">Location:</span> Abu Dhabi</li>
      </ul>
      <table>
        <tr class="b-fight-details__table-row b-fight-details__table-row__hover">
          <td class="b-fight-details__table-col">
            <a class="b-link b-link_style_black">Tom Aspinall</a>
            <a class="b-link b-link_style_black">Ciryl Gane</a>
          </td>
          <td></td><td></td><td></td><td></td><td></td>
          <td>Heavyweight</td>
          <td><p>TKO</p><p>Punches</p></td>
          <td>2</td>
          <td>3:10</td>
        </tr>
      </table>
    `;

    mockHttpService.axiosRef.get.mockResolvedValueOnce({ data: mockHtml });

    const details = await service.scrapeEventDetails(
      'http://ufcstats.com/event-details/7956f026e2672c47',
    );

    expect(details.eventName).toBe('UFC 321: Aspinall vs. Gane');
    expect(details.date).toBe('October 25, 2025');
    expect(details.location).toContain('Abu Dhabi');
    expect(details.fights.length).toBeGreaterThanOrEqual(1);
  });
});
