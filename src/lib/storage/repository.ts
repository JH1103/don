import type {
  CarFilterParams,
  CarListing,
  CreateInquiryInput,
  CreateListingInput,
  Inquiry,
  InquiryStatus,
  ListingStatus,
} from "../types";

export interface MarketplaceRepository {
  getListings(filters?: CarFilterParams): Promise<CarListing[]>;
  getListingById(id: string): Promise<CarListing | null>;
  createListing(input: CreateListingInput): Promise<CarListing>;
  updateListing(
    id: string,
    patch: Partial<Pick<CarListing, "status" | "price" | "featured">>
  ): Promise<CarListing | null>;
  deleteListing(id: string): Promise<boolean>;

  getInquiries(carId?: string): Promise<Inquiry[]>;
  createInquiry(input: CreateInquiryInput): Promise<Inquiry | null>;
  updateInquiryStatus(
    id: string,
    status: InquiryStatus
  ): Promise<Inquiry | null>;
}

export type { ListingStatus };
