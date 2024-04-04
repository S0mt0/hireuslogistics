export interface IProduct {
  _id?: string;
  name: string;
  description: string;
  banner: string;
  photos: string[];
  units: number;
  price: number;
  available: boolean;
  supplier: string;
}
