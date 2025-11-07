import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { ScrapperService } from './scrapper.service';
import { ScrapperController } from './scrapper.controller';

@Module({
  imports: [HttpModule],
  providers: [ScrapperService],
  controllers: [ScrapperController],
  exports: [ScrapperService],
})
export class ScrapperModule {}
