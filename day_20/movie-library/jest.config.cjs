module.exports = {
    preset: "ts-jest",
    testEnvironment: "node",

    testMatch: [
        "<rootDir>/tests/**/*.test.[jt]s"
    ],

    extensionsToTreatAsEsm: [".ts"],

    transform: {
        "^.+\\.tsx?$": [
            "ts-jest",
            {
                useESM: true
            }
        ]
    },

    moduleNameMapper: {
        "^(\\.{1,2}/.*)\\.js$": "$1"
    },

    collectCoverageFrom: [
        "js/router.ts",
        "js/store.ts"
    ],

    coverageDirectory: "coverage",

    coverageReporters: [
        "text",
        "lcov"
    ],

    coverageThreshold: {
        "./js/router.ts": {
            branches: 70,
            functions: 70,
            lines: 70,
            statements: 70
        },
        "./js/store.ts": {
            branches: 70,
            functions: 70,
            lines: 70,
            statements: 70
        }
    }
};
