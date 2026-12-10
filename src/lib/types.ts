export type SellerType = "dealer" | "private";

export type FuelType = "Electric" | "Hybrid" | "Petrol" | "Diesel";

export type BodyType =
  | "Sedan"
  | "SUV"
  | "Coupe"
  | "Wagon"
  | "Truck"
  | "Convertible";

export type TransmissionType = "Automatic" | "Manual";

export type DrivetrainType = "AWD" | "RWD" | "FWD" | "4WD";

export type ListingStatus = "available" | "reserved" | "sold";

export type SortOption =
  | "featured"
  | "price-asc"
  | "price-desc"
  | "mileage-asc"
  | "year-desc"
  | "newest";

export interface CarListing {
  id: string;
  title: string;
  make: string;
  model: string;
  trim: string;
  year: number;
  price: number;
  mileage: number;
  bodyType: BodyType;
  fuelType: FuelType;
  transmission: TransmissionType;
  drivetrain: DrivetrainType;
  exteriorColor: string;
  interiorColor: string;
  engine: string;
  horsepower: number;
  zeroToSixty: string;
  rangeOrMpg: string;
  vin: string;
  location: string;
  sellerType: SellerType;
  sellerName: string;
  sellerRating: number;
  sellerResponseTime: string;
  sellerVerified: boolean;
  status: ListingStatus;
  featured: boolean;
  images: string[];
  highlights: string[];
  features: string[];
  description: string;
  createdAt: string;
}

export type InquiryType = "test-drive" | "offer" | "question";

export type InquiryStatus = "new" | "contacted" | "scheduled" | "closed";

export interface Inquiry {
  id: string;
  carId: string;
  carTitle: string;
  sellerName: string;
  type: InquiryType;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  preferredDate?: string;
  offerAmount?: number;
  message: string;
  status: InquiryStatus;
  createdAt: string;
}

export interface MarketplaceDatabase {
  listings: CarListing[];
  inquiries: Inquiry[];
}

export interface CarFilterParams {
  query?: string;
  make?: string;
  bodyType?: BodyType | "all";
  fuelType?: FuelType | "all";
  transmission?: TransmissionType | "all";
  sellerType?: SellerType | "all";
  status?: ListingStatus | "all";
  minPrice?: number;
  maxPrice?: number;
  minYear?: number;
  maxMileage?: number;
  sort?: SortOption;
}

export interface CreateListingInput {
  make: string;
  model: string;
  trim: string;
  year: number;
  price: number;
  mileage: number;
  bodyType: BodyType;
  fuelType: FuelType;
  transmission: TransmissionType;
  drivetrain: DrivetrainType;
  exteriorColor: string;
  interiorColor: string;
  engine: string;
  horsepower: number;
  zeroToSixty: string;
  rangeOrMpg: string;
  vin: string;
  location: string;
  sellerType: SellerType;
  sellerName: string;
  images: string[];
  highlights: string[];
  features: string[];
  description: string;
}

export interface CreateInquiryInput {
  carId: string;
  type: InquiryType;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  preferredDate?: string;
  offerAmount?: number;
  message: string;
}
