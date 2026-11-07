/* eslint-disable */

export type GetVietmapAddressSuggestionsParams = {
/**
 * Address text; at least 2 characters.
 * @minLength 2
 * @maxLength 120
 */
text: string;
/**
 * Latitude used to rank nearby suggestions.
 * @minimum -90
 * @maximum 90
 * @nullable
 */
focus_lat?: number | null;
/**
 * Longitude used to rank nearby suggestions.
 * @minimum -180
 * @maximum 180
 * @nullable
 */
focus_lng?: number | null;
};
