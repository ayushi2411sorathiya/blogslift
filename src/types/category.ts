
export interface Category {
  _id: string;
  id: string;
  name: string;
  slug: string;
  createdAt: Date;
  blogsCount?: number;
  ebooksCount?: number;
}
