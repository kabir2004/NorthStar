export interface Category {
  id: number;
  name: string;
  emoji: string;
  color: string;
  isSystem: boolean;
  createdAt: string;
}

export interface CategoryRequest {
  name: string;
  emoji?: string;
  color?: string;
}
