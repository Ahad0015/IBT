import {
  PipeTransform,
  Injectable,
  BadRequestException,
} from '@nestjs/common';

export type Area =
  | 'BOLE'
  | 'PIASSA'
  | 'KAZANCHIS';

@Injectable()
export class ParseAreaPipe
  implements PipeTransform {

  private readonly allowedAreas: Area[] = [
    'BOLE',
    'PIASSA',
    'KAZANCHIS',
  ];

  transform(value: string): Area {

    const normalized = value.toUpperCase();

    if (
      !this.allowedAreas.includes(normalized as Area)
    ) {
      throw new BadRequestException(
        `Invalid area: ${value}. Allowed areas: ${this.allowedAreas.join(', ')}`,
      );
    }

    return normalized as Area;
  }
}