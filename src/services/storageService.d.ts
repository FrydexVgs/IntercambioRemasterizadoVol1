export interface ElfRecord {
  wishes: string[];
  score: number;
  updatedAt?: number;
}

export type ElvesDataMap = Record<string, ElfRecord>;

export function isUsingCloudStorage(): boolean;
export function subscribeToElvesData(
  callback: (data: ElvesDataMap) => void
): () => void;
export function saveElfWishlist(elfId: string, wishes: string[]): Promise<string[]>;
export function addElfScore(elfId: string, pointsEarned: number): Promise<number>;
