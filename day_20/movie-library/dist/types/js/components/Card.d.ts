import type { Movie } from "../movieData.js";
export declare function Card(movie: Movie, onViewDetails: () => void, onEdit?: () => void, onDelete?: () => void, showActions?: boolean): HTMLElement;
