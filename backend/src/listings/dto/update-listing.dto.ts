import { PartialType } from '@nestjs/mapped-types';
import { CreateListingDto } from './create-listing.dto';

/**
 * All fields optional. If `photos` is provided it replaces the full ordered
 * photo set; if omitted, existing photos are left untouched.
 */
export class UpdateListingDto extends PartialType(CreateListingDto) {}
