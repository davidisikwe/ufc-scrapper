import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { HttpService } from '@nestjs/axios';
import axios from 'axios';
import * as cheerio from 'cheerio';

@Injectable()
export class ScrapperService {
  constructor(private readonly httpService: HttpService) {}

  // This is the new method for your Lambda to call
  async sendDataToApi(payload: { type: string; data: any[] }) {
    const apiUrl = process.env.BUSINESS_LOGIC_API_URL;
    const apiKey = process.env.API_KEY;

    if (!apiUrl || !apiKey) {
      throw new Error(
        'BUSINESS_LOGIC_API_URL or API_KEY not set in environment variables',
      );
    }

    console.log(
      `Sending ${payload.data.length} ${payload.type} events to API...`,
    );

    const response = await this.httpService.axiosRef.post(apiUrl, payload, {
      headers: {
        'x-api-key': apiKey,
      },
      timeout: 10000, // 10 second timeout
    });

    console.log('API Response:', response.status, response.data);
    return response.data;
  }

  async scrapeAllCompletedUfcEvents(): Promise<any[]> {
    const maxRetries = 3;
    let lastError: any;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        console.log(`Attempt ${attempt} of ${maxRetries}`);

        const response = await this.httpService.axiosRef.get(
          'http://ufcstats.com/statistics/events/completed',
          {
            headers: {
              'User-Agent':
                'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
              Accept:
                'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
              'Accept-Language': 'en-US,en;q=0.5',
              'Accept-Encoding': 'gzip, deflate',
              Connection: 'keep-alive',
              'Upgrade-Insecure-Requests': '1',
            },
            timeout: 30000, // Increased from 10s to 30s
          },
        );

        const $ = cheerio.load(response.data);
        const events: any[] = [];

        // Debug: Count total rows found
        const totalRows = $('tr.b-statistics__table-row').length;
        console.log(`Total completed event rows found: ${totalRows}`);

        $(
          'tr.b-statistics__table-row_type_first, tr.b-statistics__table-row',
        ).each((index, element) => {
          if (index < 17) {
            // Increased to account for empty rows 0-1
            const $row = $(element);

            // Extract event name and URL
            const eventLink = $row.find(
              '.b-link.b-link_style_white, .b-link.b-link_style_black',
            );
            const eventName = eventLink.text().trim();
            const eventUrl = eventLink.attr('href') || '';

            // Extract date
            const date = $row.find('.b-statistics__date').text().trim();

            // Extract location (from the second td)
            const location = $row
              .find(
                'td.b-statistics__table-col.b-statistics__table-col_style_big-top-padding',
              )
              .text()
              .trim();

            console.log(
              `Row ${index}: "${eventName}" - "${date}" - "${location}"`,
            );

            if (eventName && eventName.length > 0) {
              events.push({
                name: eventName,
                date: date,
                location: location,
                eventUrl: eventUrl,
              });
            } else {
              console.log(`Row ${index}: Skipped - empty event name`);
            }
          }
        });

        console.log('Scraped UFC Events (Axios):', events);
        return events;
      } catch (error) {
        lastError = error;
        console.error(`Attempt ${attempt} failed:`, error.message);

        if (attempt < maxRetries) {
          const delay = attempt * 2000; // 2s, 4s delay
          console.log(`Waiting ${delay}ms before retry...`);
          await new Promise((resolve) => setTimeout(resolve, delay));
        }
      }
    }

    // If all retries failed
    throw new Error(
      `Failed after ${maxRetries} attempts. Last error: ${lastError.message}`,
    );
  }

  async scrapeAllUpcomingUfcEvents(): Promise<any[]> {
    const maxRetries = 3;
    let lastError: any;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        console.log(`Attempt ${attempt} of ${maxRetries}`);

        const response = await this.httpService.axiosRef.get(
          'http://ufcstats.com/statistics/events/upcoming',
          {
            headers: {
              'User-Agent':
                'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
              Accept:
                'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
              'Accept-Language': 'en-US,en;q=0.5',
              'Accept-Encoding': 'gzip, deflate',
              Connection: 'keep-alive',
              'Upgrade-Insecure-Requests': '1',
            },
            timeout: 30000, // Increased from 10s to 30s
          },
        );

        const $ = cheerio.load(response.data);
        const events: any[] = [];

        // Debug: Count total rows found
        const totalRows = $('tr.b-statistics__table-row').length;
        console.log(`Total completed event rows found: ${totalRows}`);

        $('tr.b-statistics__table-row').each((index, element) => {
          const $row = $(element);

          // Extract event name and URL
          const eventLink = $row.find('.b-link.b-link_style_black');
          const eventName = eventLink.text().trim();
          const eventUrl = eventLink.attr('href') || '';

          // Extract date
          const date = $row.find('.b-statistics__date').text().trim();

          // Extract location (from the second td)
          const location = $row
            .find(
              'td.b-statistics__table-col.b-statistics__table-col_style_big-top-padding',
            )
            .text()
            .trim();

          console.log(
            `Row ${index}: "${eventName}" - "${date}" - "${location}"`,
          );

          if (eventName && eventName.length > 0) {
            events.push({
              name: eventName,
              date: date,
              location: location,
              eventUrl: eventUrl,
            });
          } else {
            console.log(`Row ${index}: Skipped - empty event name`);
          }
        });

        console.log('Scraped UFC Events (Axios):', events);
        return events;
      } catch (error) {
        lastError = error;
        console.error(`Attempt ${attempt} failed:`, error.message);

        if (attempt < maxRetries) {
          const delay = attempt * 2000; // 2s, 4s delay
          console.log(`Waiting ${delay}ms before retry...`);
          await new Promise((resolve) => setTimeout(resolve, delay));
        }
      }
    }

    // If all retries failed
    throw new Error(
      `Failed after ${maxRetries} attempts. Last error: ${lastError.message}`,
    );
  }

  async scrapeEventDetails(eventUrl: string): Promise<any> {
    const maxRetries = 3;
    let lastError: any;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        console.log(`Attempt ${attempt} of ${maxRetries}`);

        const response = await this.httpService.axiosRef.get(eventUrl, {
          headers: {
            'User-Agent':
              'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
            Accept:
              'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
            'Accept-Language': 'en-US,en;q=0.5',
            'Accept-Encoding': 'gzip, deflate',
            Connection: 'keep-alive',
            'Upgrade-Insecure-Requests': '1',
          },
          timeout: 30000,
        });

        const $ = cheerio.load(response.data);

        // Extract event name
        const eventName = $('.b-content__title-highlight').text().trim();

        // Extract event details (date and location)
        const eventInfo: any = {};
        $('.b-list__box-list-item').each((index, element) => {
          const $item = $(element);
          const title = $item.find('.b-list__box-item-title').text().trim();
          const value = $item.text().replace(title, '').trim();

          if (title.includes('Date:')) {
            eventInfo.date = value;
          } else if (title.includes('Location:')) {
            eventInfo.location = value;
          }
        });

        // Extract all fights
        const fights: any[] = [];

        $(
          'tr.b-fight-details__table-row.b-fight-details__table-row__hover',
        ).each((index, element) => {
          const $row = $(element);

          // Extract winner indicator (W/L)
          // Check for "nc" (No Contest) or "draw" first
          const allFlagTexts = $row
            .find('.b-flag__text')
            .map((i, el) => $(el).text().trim().toLowerCase())
            .get();
          const flagText = allFlagTexts[0] || '';
          let winnerIndicator = '';

          // Check if it's a draw (both fighters have "draw" flag with b-flag_style_bordered)
          if (
            allFlagTexts.includes('draw') &&
            $row.find('.b-flag_style_bordered').length > 0
          ) {
            winnerIndicator = 'draw';
          } else if (allFlagTexts.includes('nc')) {
            winnerIndicator = 'nc';
          } else if ($row.find('.b-flag_style_green').length > 0) {
            winnerIndicator = 'win';
          } else {
            winnerIndicator = 'loss';
          }

          // Extract fighters (first two links in the row)
          const fighters = $row
            .find('.b-link.b-link_style_black')
            .map((i, el) => $(el).text().trim())
            .get();

          // Extract fight statistics
          const stats = $row.find('.b-fight-details__table-col').toArray();

          let knockdowns = ['', ''];
          let strikes = ['', ''];
          let takedowns = ['', ''];
          let submissions = ['', ''];

          // Parse stats from table columns
          stats.forEach((col, idx) => {
            const $col = $(col);
            const values = $col
              .find('.b-fight-details__table-text')
              .map((i, el) => $(el).text().trim())
              .get();

            // Column indices based on the table structure:
            // 0: W/L, 1: Fighter, 2: Kd, 3: Str, 4: Td, 5: Sub, 6: Weight class, 7: Method, 8: Round, 9: Time
            if (idx === 2 && values.length >= 2) knockdowns = values;
            if (idx === 3 && values.length >= 2) strikes = values;
            if (idx === 4 && values.length >= 2) takedowns = values;
            if (idx === 5 && values.length >= 2) submissions = values;
          });

          // Extract weight class, method, round, time from the row
          const weightClassCell = $row.find('td').eq(6);
          const weightClass = weightClassCell.text().trim().split('\n')[0];

          // Check if it's a championship fight (belt icon present)
          const isChampionship =
            weightClassCell.find('img[src*="belt.png"]').length > 0;

          const method = $row.find('td').eq(7).find('p').first().text().trim();
          const methodDetail = $row
            .find('td')
            .eq(7)
            .find('p')
            .last()
            .text()
            .trim();
          const round = $row.find('td').eq(8).text().trim();
          const time = $row.find('td').eq(9).text().trim();

          // Check for bonus icons (PERF, Fight, Sub, KO of the night)
          const bonuses = {
            fightOfNight: $row.find('img[src*="fight.png"]').length > 0,
            perfOfNight: $row.find('img[src*="perf.png"]').length > 0,
            subOfNight: $row.find('img[src*="sub.png"]').length > 0,
            koOfNight: $row.find('img[src*="ko.png"]').length > 0,
          };

          if (fighters.length >= 2) {
            let winner: string | null = null;
            if (winnerIndicator === 'win') {
              winner = fighters[0];
            } else if (winnerIndicator === 'loss') {
              winner = fighters[1];
            } else if (winnerIndicator === 'nc') {
              winner = 'No Contest';
            } else if (winnerIndicator === 'draw') {
              winner = 'Draw';
            }

            fights.push({
              result: winnerIndicator,
              winner: winner,
              fighterA: fighters[0],
              fighterB: fighters[1],
              knockdowns: {
                fighterA: knockdowns[0],
                fighterB: knockdowns[1],
              },
              strikes: {
                fighterA: strikes[0],
                fighterB: strikes[1],
              },
              takedowns: {
                fighterA: takedowns[0],
                fighterB: takedowns[1],
              },
              submissions: {
                fighterA: submissions[0],
                fighterB: submissions[1],
              },
              weightClass,
              isChampionship,
              method,
              methodDetail,
              round,
              time,
              bonuses,
            });
          }
        });

        const eventDetails = {
          eventName,
          date: eventInfo.date,
          location: eventInfo.location,
          fights,
        };

        console.log(`Scraped event details for: ${eventName}`);
        return eventDetails;
      } catch (error) {
        lastError = error;
        console.error(`Attempt ${attempt} failed:`, error.message);

        if (attempt < maxRetries) {
          const delay = attempt * 2000;
          console.log(`Waiting ${delay}ms before retry...`);
          await new Promise((resolve) => setTimeout(resolve, delay));
        }
      }
    }

    throw new Error(
      `Failed after ${maxRetries} attempts. Last error: ${lastError.message}`,
    );
  }
}
