/* eslint-disable */
import type { PostCreateBodyTargetType } from './postCreateBodyTargetType';
import type { PostCreateBodyStatus } from './postCreateBodyStatus';

export interface PostCreateBody {
  /**
   * @minLength 1
   * @maxLength 255
   */
  title: string;
  content?: string;
  /** @nullable */
  thumbnailId?: string | null;
  targetType: PostCreateBodyTargetType;
  targetIds?: string[];
  isFeatured?: boolean;
  status?: PostCreateBodyStatus;
  /** @nullable */
  publishedAt?: string | null;
}
