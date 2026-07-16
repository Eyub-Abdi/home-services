// Shared API types — mirror the backend serializers.

export type ListingType = 'land' | 'house';
export type SellerType = 'owner' | 'dalali';
/** Moderation pipeline: pending → approved / rejected; sold once it changes hands. */
export type ListingStatus = 'pending' | 'approved' | 'rejected' | 'sold';
export type Trade =
  | 'builder'
  | 'electrician'
  | 'plumber'
  | 'carpenter'
  | 'painter'
  | 'welder'
  | 'tiler'
  | 'ceiling_installer'
  | 'aluminium_glass'
  | 'ac_technician'
  | 'cctv_installer'
  | 'borehole_technician'
  | 'architect'
  | 'quantity_surveyor'
  | 'interior_designer';

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: string;
  createdAt: string;
}

export interface UpdateProfileInput {
  name?: string;
  email?: string;
}

export interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
}

export interface ListingPhoto {
  id: string;
  key: string;
  position: number;
  url: string;
}

export interface Listing {
  id: string;
  listingType: ListingType;
  title: string;
  price: number;
  priceNegotiable: boolean;
  area: string;
  size: string;
  description: string;
  sellerType: SellerType;
  contactName: string;
  contactPhone: string;
  status: ListingStatus;
  rejectionReason: string | null;
  photos: ListingPhoto[];
  createdAt: string;
  updatedAt: string;
}

export interface Fundi {
  id: string;
  name: string;
  trade: Trade;
  area: string;
  phone: string;
  photoKey: string | null;
  photoUrl: string | null;
  yearsExperience: number;
  notes: string | null;
  verified: boolean;
  verifiedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PaginationMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface Paginated<T> {
  data: T[];
  meta: PaginationMeta;
}

export interface ListingStats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  sold: number;
  byType: { land: number; house: number };
}

export interface FundiStats {
  total: number;
  verified: number;
  byTrade: Record<Trade, number>;
}

export type FundiRequestStatus =
  | 'pending'
  | 'accepted'
  | 'rejected'
  | 'completed'
  | 'cancelled';

/** Compact fundi summary embedded in a request. */
export interface FundiRef {
  id: string;
  name: string;
  trade: Trade;
  area: string;
  phone: string;
  photoUrl: string | null;
}

export interface FundiRequest {
  id: string;
  fundiId: string;
  fundi: FundiRef;
  customerName: string;
  customerPhone: string;
  area: string;
  description: string;
  status: FundiRequestStatus;
  respondedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface FundiRequestStats {
  total: number;
  pending: number;
  byStatus: Record<FundiRequestStatus, number>;
}

// ── Viewing requests (buyer asks to view a property) ─────────────────────────
export type ViewingRequestStatus =
  | 'pending'
  | 'scheduled'
  | 'completed'
  | 'cancelled';

/** Compact listing summary embedded in a viewing request. */
export interface ViewingListingRef {
  id: string;
  title: string;
  listingType: ListingType;
  area: string;
  price: number;
  status: ListingStatus;
  coverUrl: string | null;
}

export interface ViewingRequest {
  id: string;
  listingId: string;
  listing: ViewingListingRef;
  customerName: string;
  customerPhone: string;
  preferredDate: string;
  scheduledDate: string | null;
  notes: string | null;
  status: ViewingRequestStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ViewingRequestStats {
  total: number;
  pending: number;
  byStatus: Record<ViewingRequestStatus, number>;
}

// ── Buyer leads (what someone wants to buy) ──────────────────────────────────
export type BuyerLeadStatus = 'new' | 'matched' | 'contacted' | 'closed';

export interface BuyerLead {
  id: string;
  listingType: ListingType;
  customerName: string;
  customerPhone: string;
  areaPreference: string;
  budgetMin: number | null;
  budgetMax: number | null;
  sizePreference: string | null;
  notes: string | null;
  status: BuyerLeadStatus;
  createdAt: string;
  updatedAt: string;
}

export interface BuyerLeadStats {
  total: number;
  new: number;
  byStatus: Record<BuyerLeadStatus, number>;
}

export interface UploadedFile {
  key: string;
  url: string;
}

// Payloads
export interface ListingInput {
  listingType: ListingType;
  title: string;
  price: number;
  priceNegotiable: boolean;
  area: string;
  size: string;
  description: string;
  sellerType: SellerType;
  contactName: string;
  contactPhone: string;
  photos: string[]; // ordered storage keys
}

/** Payload for the moderation endpoint. `rejectionReason` required when rejecting. */
export interface ModerateListingInput {
  status: ListingStatus;
  rejectionReason?: string;
}

export interface FundiInput {
  name: string;
  trade: Trade;
  area: string;
  phone: string;
  photoKey?: string;
  yearsExperience: number;
  notes?: string;
}

export interface FundiRequestInput {
  fundiId: string;
  customerName: string;
  customerPhone: string;
  area: string;
  description: string;
  status?: FundiRequestStatus;
}

export interface ViewingRequestInput {
  listingId: string;
  customerName: string;
  customerPhone: string;
  preferredDate: string; // ISO
  scheduledDate?: string | null; // ISO, admin-confirmed
  notes?: string;
  status?: ViewingRequestStatus;
}

export interface BuyerLeadInput {
  listingType: ListingType;
  customerName: string;
  customerPhone: string;
  areaPreference: string;
  budgetMin?: number | null;
  budgetMax?: number | null;
  sizePreference?: string;
  notes?: string;
  status?: BuyerLeadStatus;
}
