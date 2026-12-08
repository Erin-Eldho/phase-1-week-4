export interface Movie {
    id: string;
    title: string;
    year: number;
    genre: string;
    rating: number;
    description: string;
}
export declare const movies: Movie[];
export declare function getMovieById(id: string | number): Movie | undefined;
