export type ProductImage = {
  url: string;
  publicId?: string;
};

export type Product = {
  _id: string;
  title: string;
  slug: string;
  description?: string;
  images?: ProductImage[];
  price: number;
  compareAtPrice?: number;
  currency?: string;
  stock?: number;
  ratingAvg?: number;
  ratingCount?: number;
  category?: {
    name: string;
    slug: string;
  };
  seller?: {
    storeName: string;
    slug: string;
  };
};
