import { PartialType } from '@nestjs/mapped-types';
import { CreateBuyerLeadDto } from './create-buyer-lead.dto';

export class UpdateBuyerLeadDto extends PartialType(CreateBuyerLeadDto) {}
