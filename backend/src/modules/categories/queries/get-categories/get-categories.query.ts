import { GetCategoriesDto } from '../../dto/get-categories.dto';

export class GetCategoriesQuery {
  constructor(public readonly dto: GetCategoriesDto) {}
}
