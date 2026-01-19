const { validationResult } = require("express-validator");

jest.mock("../../models/genre");
jest.mock("../../models/book");

const Genre = require("../../models/genre");
const Book = require("../../models/book");
const genreController = require("../../controllers/genreController");

describe("genreController", () => {
  let mockReq;
  let mockRes;
  let mockNext;

  beforeEach(() => {
    jest.clearAllMocks();

    mockReq = {
      body: {},
      params: {},
    };

    mockRes = {
      render: jest.fn(),
      redirect: jest.fn(),
    };

    mockNext = jest.fn();
  });

  describe("genre_delete_post", () => {
    it("should delete genre and redirect when no books exist", async () => {
      const mockGenre = {
        _id: "507f1f77bcf86cd799439011",
        name: "Science Fiction",
      };

      mockReq.params.id = "507f1f77bcf86cd799439011";
      mockReq.body.id = "507f1f77bcf86cd799439011";

      Genre.findById = jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockGenre),
      });

      Book.find = jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue([]),
      });

      Genre.findByIdAndDelete = jest.fn().mockResolvedValue();

      await genreController.genre_delete_post(mockReq, mockRes, mockNext);

      expect(Genre.findByIdAndDelete).toHaveBeenCalledWith(
        "507f1f77bcf86cd799439011"
      );
      expect(mockRes.redirect).toHaveBeenCalledWith("/catalog/genres");
    });

    it("should NOT delete genre when books exist and render delete page", async () => {
      const mockGenre = {
        _id: "507f1f77bcf86cd799439011",
        name: "Science Fiction",
      };
      const mockBooks = [
        { title: "Dune", summary: "A sci-fi epic" },
        { title: "Foundation", summary: "Another sci-fi classic" },
      ];

      mockReq.params.id = "507f1f77bcf86cd799439011";
      mockReq.body.id = "507f1f77bcf86cd799439011";

      Genre.findById = jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockGenre),
      });

      Book.find = jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockBooks),
      });

      Genre.findByIdAndDelete = jest.fn();

      await genreController.genre_delete_post(mockReq, mockRes, mockNext);

      expect(Genre.findByIdAndDelete).not.toHaveBeenCalled();
      expect(mockRes.render).toHaveBeenCalledWith("genre_delete", {
        title: "Delete Genre",
        genre: mockGenre,
        genre_books: mockBooks,
      });
    });

    it("should handle single book preventing deletion", async () => {
      const mockGenre = {
        _id: "507f1f77bcf86cd799439011",
        name: "Fantasy",
      };
      const mockBooks = [{ title: "The Hobbit", summary: "A fantasy adventure" }];

      mockReq.params.id = "507f1f77bcf86cd799439011";
      mockReq.body.id = "507f1f77bcf86cd799439011";

      Genre.findById = jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockGenre),
      });

      Book.find = jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockBooks),
      });

      Genre.findByIdAndDelete = jest.fn();

      await genreController.genre_delete_post(mockReq, mockRes, mockNext);

      expect(Genre.findByIdAndDelete).not.toHaveBeenCalled();
      expect(mockRes.render).toHaveBeenCalledWith("genre_delete", {
        title: "Delete Genre",
        genre: mockGenre,
        genre_books: mockBooks,
      });
    });
  });

  describe("genre_delete_get", () => {
    it("should render delete confirmation page with genre and books", async () => {
      const mockGenre = {
        _id: "507f1f77bcf86cd799439011",
        name: "Mystery",
      };
      const mockBooks = [{ title: "Murder on the Orient Express" }];

      mockReq.params.id = "507f1f77bcf86cd799439011";

      Genre.findById = jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockGenre),
      });

      Book.find = jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockBooks),
      });

      await genreController.genre_delete_get(mockReq, mockRes, mockNext);

      expect(mockRes.render).toHaveBeenCalledWith("genre_delete", {
        title: "Delete Genre",
        genre: mockGenre,
        genre_books: mockBooks,
      });
    });

    it("should redirect to genres list when genre not found", async () => {
      mockReq.params.id = "507f1f77bcf86cd799439011";

      Genre.findById = jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      Book.find = jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue([]),
      });

      await genreController.genre_delete_get(mockReq, mockRes, mockNext);

      expect(mockRes.redirect).toHaveBeenCalledWith("/catalog/genres");
    });
  });

  describe("genre_list", () => {
    it("should render genre list with all genres", async () => {
      const mockGenres = [
        { name: "Fantasy" },
        { name: "Science Fiction" },
        { name: "Mystery" },
      ];

      Genre.find = jest.fn().mockReturnValue({
        sort: jest.fn().mockReturnValue({
          exec: jest.fn().mockResolvedValue(mockGenres),
        }),
      });

      await genreController.genre_list(mockReq, mockRes, mockNext);

      expect(Genre.find).toHaveBeenCalled();
      expect(mockRes.render).toHaveBeenCalledWith("genre_list", {
        title: "Genre List",
        list_genres: mockGenres,
      });
    });

    it("should render empty genre list", async () => {
      Genre.find = jest.fn().mockReturnValue({
        sort: jest.fn().mockReturnValue({
          exec: jest.fn().mockResolvedValue([]),
        }),
      });

      await genreController.genre_list(mockReq, mockRes, mockNext);

      expect(mockRes.render).toHaveBeenCalledWith("genre_list", {
        title: "Genre List",
        list_genres: [],
      });
    });
  });

  describe("genre_detail", () => {
    it("should render genre detail with genre and books", async () => {
      const mockGenre = {
        _id: "507f1f77bcf86cd799439011",
        name: "Horror",
      };
      const mockBooks = [{ title: "It" }, { title: "The Shining" }];

      mockReq.params.id = "507f1f77bcf86cd799439011";

      Genre.findById = jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockGenre),
      });

      Book.find = jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockBooks),
      });

      await genreController.genre_detail(mockReq, mockRes, mockNext);

      expect(mockRes.render).toHaveBeenCalledWith("genre_detail", {
        title: "Genre Detail",
        genre: mockGenre,
        genre_books: mockBooks,
      });
    });

    it("should call next with 404 error when genre not found", async () => {
      mockReq.params.id = "507f1f77bcf86cd799439011";

      Genre.findById = jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      Book.find = jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue([]),
      });

      await genreController.genre_detail(mockReq, mockRes, mockNext);

      expect(mockNext).toHaveBeenCalledWith(
        expect.objectContaining({
          message: "Genre not found",
          status: 404,
        })
      );
    });
  });

  describe("genre_create_get", () => {
    it("should render genre form for creation", () => {
      genreController.genre_create_get(mockReq, mockRes, mockNext);

      expect(mockRes.render).toHaveBeenCalledWith("genre_form", {
        title: "Create Genre",
      });
    });
  });

  describe("genre_create_post validation", () => {
    const runValidation = async (body) => {
      mockReq.body = body;

      const validators = genreController.genre_create_post.slice(0, -1);
      for (const validator of validators) {
        await validator.run(mockReq);
      }

      return validationResult(mockReq);
    };

    it("should pass validation with valid genre name", async () => {
      const result = await runValidation({
        name: "Science Fiction",
      });

      expect(result.isEmpty()).toBe(true);
    });

    it("should fail validation when name is empty", async () => {
      const result = await runValidation({
        name: "",
      });

      expect(result.isEmpty()).toBe(false);
      const errors = result.array();
      expect(errors.some((e) => e.path === "name")).toBe(true);
    });

    it("should fail validation when name is too short", async () => {
      const result = await runValidation({
        name: "AB",
      });

      expect(result.isEmpty()).toBe(false);
      const errors = result.array();
      expect(
        errors.some(
          (e) => e.path === "name" && e.msg.includes("at least 3 characters")
        )
      ).toBe(true);
    });

    it("should pass validation with exactly 3 characters", async () => {
      const result = await runValidation({
        name: "Sci",
      });

      expect(result.isEmpty()).toBe(true);
    });
  });

  describe("genre_create_post handler", () => {
    const runCreateHandler = async (body) => {
      mockReq.body = body;

      const validators = genreController.genre_create_post.slice(0, -1);
      for (const validator of validators) {
        await validator.run(mockReq);
      }

      const handler =
        genreController.genre_create_post[
          genreController.genre_create_post.length - 1
        ];
      await handler(mockReq, mockRes, mockNext);
    };

    it("should render form with errors when validation fails", async () => {
      await runCreateHandler({
        name: "",
      });

      expect(mockRes.render).toHaveBeenCalledWith(
        "genre_form",
        expect.objectContaining({
          title: "Create Genre",
          errors: expect.any(Array),
        })
      );
    });

    it("should redirect to existing genre when duplicate found", async () => {
      const existingGenre = {
        _id: "507f1f77bcf86cd799439011",
        name: "Fantasy",
        url: "/catalog/genre/507f1f77bcf86cd799439011",
      };

      Genre.findOne = jest.fn().mockReturnValue({
        collation: jest.fn().mockReturnValue({
          exec: jest.fn().mockResolvedValue(existingGenre),
        }),
      });

      await runCreateHandler({
        name: "Fantasy",
      });

      expect(mockRes.redirect).toHaveBeenCalledWith(existingGenre.url);
    });

    it("should save new genre and redirect when validation passes", async () => {
      const mockSave = jest.fn().mockResolvedValue();
      Genre.mockImplementation(() => ({
        save: mockSave,
        url: "/catalog/genre/123",
      }));

      Genre.findOne = jest.fn().mockReturnValue({
        collation: jest.fn().mockReturnValue({
          exec: jest.fn().mockResolvedValue(null),
        }),
      });

      await runCreateHandler({
        name: "New Genre",
      });

      expect(mockSave).toHaveBeenCalled();
      expect(mockRes.redirect).toHaveBeenCalledWith("/catalog/genre/123");
    });
  });

  describe("genre_update_get", () => {
    it("should render update form with genre data", async () => {
      const mockGenre = {
        _id: "507f1f77bcf86cd799439011",
        name: "Romance",
      };

      mockReq.params.id = "507f1f77bcf86cd799439011";

      Genre.findById = jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockGenre),
      });

      await genreController.genre_update_get(mockReq, mockRes, mockNext);

      expect(mockRes.render).toHaveBeenCalledWith("genre_form", {
        title: "Update Genre",
        genre: mockGenre,
      });
    });

    it("should call next with 404 error when genre not found", async () => {
      mockReq.params.id = "507f1f77bcf86cd799439011";

      Genre.findById = jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      await genreController.genre_update_get(mockReq, mockRes, mockNext);

      expect(mockNext).toHaveBeenCalledWith(
        expect.objectContaining({
          message: "Genre not found",
          status: 404,
        })
      );
    });
  });

  describe("genre_update_post validation", () => {
    const runValidation = async (body, params = {}) => {
      mockReq.body = body;
      mockReq.params = params;

      const validators = genreController.genre_update_post.slice(0, -1);
      for (const validator of validators) {
        await validator.run(mockReq);
      }

      return validationResult(mockReq);
    };

    it("should pass validation with valid genre name", async () => {
      const result = await runValidation(
        { name: "Updated Genre" },
        { id: "507f1f77bcf86cd799439011" }
      );

      expect(result.isEmpty()).toBe(true);
    });

    it("should fail validation when name is too short", async () => {
      const result = await runValidation(
        { name: "AB" },
        { id: "507f1f77bcf86cd799439011" }
      );

      expect(result.isEmpty()).toBe(false);
      const errors = result.array();
      expect(errors.some((e) => e.path === "name")).toBe(true);
    });
  });

  describe("genre_update_post handler", () => {
    const runUpdateHandler = async (body, params = {}) => {
      mockReq.body = body;
      mockReq.params = params;

      const validators = genreController.genre_update_post.slice(0, -1);
      for (const validator of validators) {
        await validator.run(mockReq);
      }

      const handler =
        genreController.genre_update_post[
          genreController.genre_update_post.length - 1
        ];
      await handler(mockReq, mockRes, mockNext);
    };

    it("should render form with errors when validation fails", async () => {
      await runUpdateHandler({ name: "" }, { id: "507f1f77bcf86cd799439011" });

      expect(mockRes.render).toHaveBeenCalledWith(
        "genre_form",
        expect.objectContaining({
          title: "Update Genre",
          errors: expect.any(Array),
        })
      );
    });

    it("should update genre and redirect when validation passes", async () => {
      Genre.findByIdAndUpdate = jest.fn().mockResolvedValue();
      Genre.mockImplementation(() => ({
        url: "/catalog/genre/507f1f77bcf86cd799439011",
      }));

      await runUpdateHandler(
        { name: "Updated Genre Name" },
        { id: "507f1f77bcf86cd799439011" }
      );

      expect(Genre.findByIdAndUpdate).toHaveBeenCalledWith(
        "507f1f77bcf86cd799439011",
        expect.any(Object)
      );
      expect(mockRes.redirect).toHaveBeenCalledWith(
        "/catalog/genre/507f1f77bcf86cd799439011"
      );
    });
  });
});
