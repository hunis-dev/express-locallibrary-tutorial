# Testing Guide

This document explains how to run tests and interpret coverage output for the Express LocalLibrary Tutorial project.

## Prerequisites

Make sure you have Node.js 22.x or later installed. Install project dependencies before running tests:

```bash
npm install
```

## Running Tests

The project uses Jest for unit testing with mocked Mongoose models. Tests run without requiring a real MongoDB connection.

### Run all tests

```bash
npm test
```

This runs Jest with the `--runInBand` flag to execute tests sequentially, which helps prevent any potential race conditions.

### Run tests with coverage

```bash
npm run coverage
```

This generates a coverage report showing how much of the codebase is covered by tests.

## Test Structure

Tests are located in the `__tests__/` directory:

```
__tests__/
└── controllers/
    ├── authorController.test.js
    └── genreController.test.js
```

### Controller Tests

The controller tests use Jest's mocking capabilities to mock Mongoose models. This allows testing controller logic without connecting to a real database.

Key testing patterns used:

1. **Validation testing**: Tests run express-validator middleware and check for expected validation errors
2. **Handler testing**: Tests mock req/res/next objects and verify controller behavior
3. **Model mocking**: Mongoose models are mocked using `jest.mock()` to simulate database operations

## Interpreting Coverage Output

When you run `npm run coverage`, Jest generates a coverage report with the following metrics:

| Metric | Description |
|--------|-------------|
| % Stmts | Percentage of statements executed |
| % Branch | Percentage of branches (if/else) executed |
| % Funcs | Percentage of functions called |
| % Lines | Percentage of lines executed |

### Coverage Report Example

```
----------------------------|---------|----------|---------|---------|-------------------
File                        | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
----------------------------|---------|----------|---------|---------|-------------------
All files                   |   38.69 |    37.14 |   33.33 |   38.81 |
 controllers                |   45.85 |    39.39 |   44.44 |   46.05 |
  authorController.js       |     100 |      100 |     100 |     100 |
  genreController.js        |     100 |      100 |     100 |     100 |
----------------------------|---------|----------|---------|---------|-------------------
```

### Coverage Reports

After running coverage, detailed HTML reports are generated in the `coverage/` directory. Open `coverage/lcov-report/index.html` in a browser for an interactive view of coverage data.

## Writing New Tests

When adding new tests:

1. Create test files in `__tests__/` with the `.test.js` extension
2. Mock Mongoose models at the top of the file using `jest.mock()`
3. Use `beforeEach` to reset mocks and set up fresh req/res/next objects
4. Test both success and error paths for each controller function

### Example Test Pattern

```javascript
jest.mock("../../models/myModel");
const MyModel = require("../../models/myModel");
const myController = require("../../controllers/myController");

describe("myController", () => {
  let mockReq, mockRes, mockNext;

  beforeEach(() => {
    jest.clearAllMocks();
    mockReq = { body: {}, params: {} };
    mockRes = { render: jest.fn(), redirect: jest.fn() };
    mockNext = jest.fn();
  });

  it("should handle the request", async () => {
    MyModel.find = jest.fn().mockReturnValue({
      exec: jest.fn().mockResolvedValue([]),
    });

    await myController.list(mockReq, mockRes, mockNext);

    expect(mockRes.render).toHaveBeenCalled();
  });
});
```

## Continuous Integration

Tests run automatically on pull requests via GitHub Actions. The CI workflow:

1. Checks out the code
2. Sets up Node.js 22.x
3. Installs dependencies with `npm ci`
4. Runs tests with `npm test`
5. Generates coverage report with `npm run coverage`
