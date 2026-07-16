import { Injectable, NotFoundException } from '@nestjs/common';
import { ListingsService } from '../listings/listings.service';
import { FundisService } from '../fundis/fundis.service';
import { QueryListingDto } from '../listings/dto/query-listing.dto';
import { QueryFundiDto } from '../fundis/dto/query-fundi.dto';

/**
 * Read-only, unauthenticated browse surface for the mobile app. Delegates to the
 * existing admin services but hard-forces the public visibility rules: only
 * `approved` listings and only `verified` fundis are ever returned.
 */
@Injectable()
export class PublicService {
  constructor(
    private readonly listings: ListingsService,
    private readonly fundis: FundisService,
  ) {}

  listListings(query: QueryListingDto) {
    return this.listings.findAll({ ...query, status: 'approved' });
  }

  async getListing(id: string) {
    const listing = await this.listings.findOne(id);
    if (listing.status !== 'approved') {
      throw new NotFoundException('Listing not found.');
    }
    return listing;
  }

  listFundis(query: QueryFundiDto) {
    return this.fundis.findAll({ ...query, verified: true });
  }

  /** Distinct services offered across verified fundis (service-first browse). */
  listServices() {
    return this.fundis.listServices();
  }

  async getFundi(id: string) {
    const fundi = await this.fundis.findOne(id);
    if (!fundi.verified) {
      throw new NotFoundException('Fundi not found.');
    }
    return fundi;
  }
}
