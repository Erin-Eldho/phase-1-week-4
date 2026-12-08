/** @jest-environment jsdom */

import { jest } from "@jest/globals";
import { renderHomePage } from "../js/pages/homePage.js";
import type { Movie } from "../js/movieData.js";

type HomeState = {
    movies: Movie[];
};

describe("Home Page", () => {
    test("renders the home page as a DOM element", () => {
        const state: HomeState = {
            movies: [
                {
                    id: "1",
                    title: "Inception",
                    year: 2010,
                    genre: "Sci-Fi",
                    rating: 8.8,
                    description: "A thief enters people's dreams."
                },
                {
                    id: "2",
                    title: "Interstellar",
                    year: 2014,
                    genre: "Sci-Fi",
                    rating: 8.7,
                    description: "A journey through space."
                }
            ]
        };
        const navigate = jest.fn<(path: string) => void>();
        const page = renderHomePage(state, {}, navigate);

        expect(page).toBeInstanceOf(HTMLElement);
        expect(page.textContent).toContain("Welcome to Movie Library");
        expect(page.textContent).toContain("Inception");
        expect(page.textContent).toContain("Interstellar");
    });

    test("renders no more than three featured movies", () => {
        const state: HomeState = {
            movies: Array.from({ length: 5 }, (_, index) => ({
                id: String(index + 1),
                title: `Movie ${index + 1}`,
                year: 2020,
                genre: "Drama",
                rating: 8,
                description: `Description for Movie ${index + 1}`
            }))
        };
        const page = renderHomePage(state, {}, jest.fn<(path: string) => void>());
        expect(page.querySelectorAll(".movie-grid .movie-card")).toHaveLength(3);
    });
});
