/* eslint-disable */
import type { PostUpdateBodyTargetType } from './postUpdateBodyTargetType';
import type { PostUpdateBodyStatus } from './postUpdateBodyStatus';

export interface PostUpdateBody {
  /**
   * @minLength 1
   * @maxLength 255
   */
  title?: string;
  /** @nullable */
  content?: string | null;
  /** @nullable */
  thumbnailId?: string | null;
  targetType?: PostUpdateBodyTargetType;
  targetIds?: string[];
  isFeatured?: boolean;
  status?: PostUpdateBodyStatus;
  /** @nullable */
  publishedAt?: string | null;
}
