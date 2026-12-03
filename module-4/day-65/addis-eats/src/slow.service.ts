import { Injectable } from '@nestjs/common';

@Injectable()
export class SlowService {

  async waitForSixSeconds(): Promise<string> {

    await new Promise<void>((resolve) => {
      setTimeout(resolve, 6000);
    });

    return 'This response took six seconds';
  }
}