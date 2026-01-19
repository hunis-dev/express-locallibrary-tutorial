const { validationResult } = require("express-validator");

jest.mock("../../models/author");
jest.mock("../../models/book");

const Author = require("../../models/author");
const Book = require("../../models/book");
const authorController = require("../../controllers/authorController");

describe("authorController", () => {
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

  describe("author_create_post validation", () => {
    const runValidation = async (body) => {
      mockReq.body = body;

      const validators = authorController.author_create_post.slice(0, -1);
      for (const validator of validators) {
        await validator.run(mockReq);
      }

      return validationResult(mockReq);
    };

    it("should pass validation with valid author data", async () => {
      const result = await runValidation({
        first_name: "John",
        family_name: "Doe",
        date_of_birth: "1990-01-15",
        date_of_death: "",
      });

      expect(result.isEmpty()).toBe(true);
    });

    it("should fail validation when first_name is empty", async () => {
      const result = await runValidation({
        first_name: "",
        family_name: "Doe",
        date_of_birth: "1990-01-15",
        date_of_death: "",
      });

      expect(result.isEmpty()).toBe(false);
      const errors = result.array();
      expect(errors.some((e) => e.path === "first_name")).toBe(true);
    });

    it("should fail validation when family_name is empty", async () => {
      const result = await runValidation({
        first_name: "John",
        family_name: "",
        date_of_birth: "1990-01-15",
        date_of_death: "",
      });

      expect(result.isEmpty()).toBe(false);
      const errors = result.array();
      expect(errors.some((e) => e.path === "family_name")).toBe(true);
    });

    it("should fail validation when first_name has non-alphanumeric characters", async () => {
      const result = await runValidation({
        first_name: "John@123",
        family_name: "Doe",
        date_of_birth: "1990-01-15",
        date_of_death: "",
      });

      expect(result.isEmpty()).toBe(false);
      const errors = result.array();
      expect(
        errors.some(
          (e) =>
            e.path === "first_name" &&
            e.msg.includes("non-alphanumeric")
        )
      ).toBe(true);
    });

    it("should fail validation when family_name has non-alphanumeric characters", async () => {
      const result = await runValidation({
        first_name: "John",
        family_name: "Doe#Smith",
        date_of_birth: "1990-01-15",
        date_of_death: "",
      });

      expect(result.isEmpty()).toBe(false);
      const errors = result.array();
      expect(
        errors.some(
          (e) =>
            e.path === "family_name" &&
            e.msg.includes("non-alphanumeric")
        )
      ).toBe(true);
    });

    it("should fail validation with invalid date_of_birth format", async () => {
      const result = await runValidation({
        first_name: "John",
        family_name: "Doe",
        date_of_birth: "not-a-date",
        date_of_death: "",
      });

      expect(result.isEmpty()).toBe(false);
      const errors = result.array();
      expect(errors.some((e) => e.path === "date_of_birth")).toBe(true);
    });

    it("should fail validation with invalid date_of_death format", async () => {
      const result = await runValidation({
        first_name: "John",
        family_name: "Doe",
        date_of_birth: "1990-01-15",
        date_of_death: "invalid-date",
      });

      expect(result.isEmpty()).toBe(false);
      const errors = result.array();
      expect(errors.some((e) => e.path === "date_of_death")).toBe(true);
    });

    it("should allow empty optional date fields", async () => {
      const result = await runValidation({
        first_name: "John",
        family_name: "Doe",
        date_of_birth: "",
        date_of_death: "",
      });

      expect(result.isEmpty()).toBe(true);
    });
  });

  describe("author_create_post handler", () => {
    const runCreateHandler = async (body) => {
      mockReq.body = body;

      const validators = authorController.author_create_post.slice(0, -1);
      for (const validator of validators) {
        await validator.run(mockReq);
      }

      const handler =
        authorController.author_create_post[
          authorController.author_create_post.length - 1
        ];
      await handler(mockReq, mockRes, mockNext);
    };

    it("should render form with errors when validation fails", async () => {
      await runCreateHandler({
        first_name: "",
        family_name: "",
        date_of_birth: "",
        date_of_death: "",
      });

      expect(mockRes.render).toHaveBeenCalledWith(
        "author_form",
        expect.objectContaining({
          title: "Create Author",
          errors: expect.any(Array),
        })
      );
    });

    it("should save author and redirect when validation passes", async () => {
      const mockSave = jest.fn().mockResolvedValue();
      Author.mockImplementation(() => ({
        save: mockSave,
        url: "/catalog/author/123",
      }));

      await runCreateHandler({
        first_name: "John",
        family_name: "Doe",
        date_of_birth: "1990-01-15",
        date_of_death: "",
      });

      expect(mockSave).toHaveBeenCalled();
      expect(mockRes.redirect).toHaveBeenCalledWith("/catalog/author/123");
    });
  });

  describe("author_update_post validation", () => {
    const runValidation = async (body, params = {}) => {
      mockReq.body = body;
      mockReq.params = params;

      const validators = authorController.author_update_post.slice(0, -1);
      for (const validator of validators) {
        await validator.run(mockReq);
      }

      return validationResult(mockReq);
    };

    it("should pass validation with valid author data", async () => {
      const result = await runValidation(
        {
          first_name: "Jane",
          family_name: "Smith",
          date_of_birth: "1985-05-20",
          date_of_death: "2020-12-31",
        },
        { id: "507f1f77bcf86cd799439011" }
      );

      expect(result.isEmpty()).toBe(true);
    });

    it("should fail validation when first_name is empty", async () => {
      const result = await runValidation(
        {
          first_name: "",
          family_name: "Smith",
          date_of_birth: "1985-05-20",
          date_of_death: "",
        },
        { id: "507f1f77bcf86cd799439011" }
      );

      expect(result.isEmpty()).toBe(false);
      const errors = result.array();
      expect(errors.some((e) => e.path === "first_name")).toBe(true);
    });

    it("should fail validation when family_name is empty", async () => {
      const result = await runValidation(
        {
          first_name: "Jane",
          family_name: "",
          date_of_birth: "1985-05-20",
          date_of_death: "",
        },
        { id: "507f1f77bcf86cd799439011" }
      );

      expect(result.isEmpty()).toBe(false);
      const errors = result.array();
      expect(errors.some((e) => e.path === "family_name")).toBe(true);
    });

    it("should fail validation when first_name has special characters", async () => {
      const result = await runValidation(
        {
          first_name: "Jane!",
          family_name: "Smith",
          date_of_birth: "1985-05-20",
          date_of_death: "",
        },
        { id: "507f1f77bcf86cd799439011" }
      );

      expect(result.isEmpty()).toBe(false);
      const errors = result.array();
      expect(
        errors.some(
          (e) =>
            e.path === "first_name" &&
            e.msg.includes("non-alphanumeric")
        )
      ).toBe(true);
    });

    it("should fail validation with invalid date format", async () => {
      const result = await runValidation(
        {
          first_name: "Jane",
          family_name: "Smith",
          date_of_birth: "invalid",
          date_of_death: "",
        },
        { id: "507f1f77bcf86cd799439011" }
      );

      expect(result.isEmpty()).toBe(false);
      const errors = result.array();
      expect(errors.some((e) => e.path === "date_of_birth")).toBe(true);
    });
  });

  describe("author_update_post handler", () => {
    const runUpdateHandler = async (body, params = {}) => {
      mockReq.body = body;
      mockReq.params = params;

      const validators = authorController.author_update_post.slice(0, -1);
      for (const validator of validators) {
        await validator.run(mockReq);
      }

      const handler =
        authorController.author_update_post[
          authorController.author_update_post.length - 1
        ];
      await handler(mockReq, mockRes, mockNext);
    };

    it("should render form with errors when validation fails", async () => {
      await runUpdateHandler(
        {
          first_name: "",
          family_name: "",
          date_of_birth: "",
          date_of_death: "",
        },
        { id: "507f1f77bcf86cd799439011" }
      );

      expect(mockRes.render).toHaveBeenCalledWith(
        "author_form",
        expect.objectContaining({
          title: "Update Author",
          errors: expect.any(Array),
        })
      );
    });

    it("should update author and redirect when validation passes", async () => {
      Author.findByIdAndUpdate = jest.fn().mockResolvedValue();
      Author.mockImplementation(() => ({
        url: "/catalog/author/507f1f77bcf86cd799439011",
      }));

      await runUpdateHandler(
        {
          first_name: "Jane",
          family_name: "Smith",
          date_of_birth: "1985-05-20",
          date_of_death: "",
        },
        { id: "507f1f77bcf86cd799439011" }
      );

      expect(Author.findByIdAndUpdate).toHaveBeenCalledWith(
        "507f1f77bcf86cd799439011",
        expect.any(Object)
      );
      expect(mockRes.redirect).toHaveBeenCalledWith(
        "/catalog/author/507f1f77bcf86cd799439011"
      );
    });
  });

  describe("author_list", () => {
    it("should render author list with all authors", async () => {
      const mockAuthors = [
        { first_name: "John", family_name: "Doe" },
        { first_name: "Jane", family_name: "Smith" },
      ];

      Author.find = jest.fn().mockReturnValue({
        sort: jest.fn().mockReturnValue({
          exec: jest.fn().mockResolvedValue(mockAuthors),
        }),
      });

      await authorController.author_list(mockReq, mockRes, mockNext);

      expect(Author.find).toHaveBeenCalled();
      expect(mockRes.render).toHaveBeenCalledWith("author_list", {
        title: "Author List",
        author_list: mockAuthors,
      });
    });
  });

  describe("author_detail", () => {
    it("should render author detail with author and books", async () => {
      const mockAuthor = {
        _id: "507f1f77bcf86cd799439011",
        first_name: "John",
        family_name: "Doe",
      };
      const mockBooks = [{ title: "Book 1" }, { title: "Book 2" }];

      mockReq.params.id = "507f1f77bcf86cd799439011";

      Author.findById = jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockAuthor),
      });

      Book.find = jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockBooks),
      });

      await authorController.author_detail(mockReq, mockRes, mockNext);

      expect(mockRes.render).toHaveBeenCalledWith("author_detail", {
        title: "Author Detail",
        author: mockAuthor,
        author_books: mockBooks,
      });
    });

    it("should call next with 404 error when author not found", async () => {
      mockReq.params.id = "507f1f77bcf86cd799439011";

      Author.findById = jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      Book.find = jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue([]),
      });

      await authorController.author_detail(mockReq, mockRes, mockNext);

      expect(mockNext).toHaveBeenCalledWith(
        expect.objectContaining({
          message: "Author not found",
          status: 404,
        })
      );
    });
  });

  describe("author_create_get", () => {
    it("should render author form for creation", () => {
      authorController.author_create_get(mockReq, mockRes, mockNext);

      expect(mockRes.render).toHaveBeenCalledWith("author_form", {
        title: "Create Author",
      });
    });
  });

  describe("author_delete_get", () => {
    it("should render delete confirmation page with author and books", async () => {
      const mockAuthor = {
        _id: "507f1f77bcf86cd799439011",
        first_name: "John",
        family_name: "Doe",
      };
      const mockBooks = [{ title: "Book 1" }];

      mockReq.params.id = "507f1f77bcf86cd799439011";

      Author.findById = jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockAuthor),
      });

      Book.find = jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockBooks),
      });

      await authorController.author_delete_get(mockReq, mockRes, mockNext);

      expect(mockRes.render).toHaveBeenCalledWith("author_delete", {
        title: "Delete Author",
        author: mockAuthor,
        author_books: mockBooks,
      });
    });

    it("should redirect to authors list when author not found", async () => {
      mockReq.params.id = "507f1f77bcf86cd799439011";

      Author.findById = jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      Book.find = jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue([]),
      });

      await authorController.author_delete_get(mockReq, mockRes, mockNext);

      expect(mockRes.redirect).toHaveBeenCalledWith("/catalog/authors");
    });
  });

  describe("author_delete_post", () => {
    it("should delete author and redirect when no books exist", async () => {
      const mockAuthor = {
        _id: "507f1f77bcf86cd799439011",
        first_name: "John",
        family_name: "Doe",
      };

      mockReq.params.id = "507f1f77bcf86cd799439011";
      mockReq.body.authorid = "507f1f77bcf86cd799439011";

      Author.findById = jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockAuthor),
      });

      Book.find = jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue([]),
      });

      Author.findByIdAndDelete = jest.fn().mockResolvedValue();

      await authorController.author_delete_post(mockReq, mockRes, mockNext);

      expect(Author.findByIdAndDelete).toHaveBeenCalledWith(
        "507f1f77bcf86cd799439011"
      );
      expect(mockRes.redirect).toHaveBeenCalledWith("/catalog/authors");
    });

    it("should render delete page when author has books", async () => {
      const mockAuthor = {
        _id: "507f1f77bcf86cd799439011",
        first_name: "John",
        family_name: "Doe",
      };
      const mockBooks = [{ title: "Book 1" }];

      mockReq.params.id = "507f1f77bcf86cd799439011";
      mockReq.body.authorid = "507f1f77bcf86cd799439011";

      Author.findById = jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockAuthor),
      });

      Book.find = jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockBooks),
      });

      await authorController.author_delete_post(mockReq, mockRes, mockNext);

      expect(Author.findByIdAndDelete).not.toHaveBeenCalled();
      expect(mockRes.render).toHaveBeenCalledWith("author_delete", {
        title: "Delete Author",
        author: mockAuthor,
        author_books: mockBooks,
      });
    });
  });

  describe("author_update_get", () => {
    it("should render update form with author data", async () => {
      const mockAuthor = {
        _id: "507f1f77bcf86cd799439011",
        first_name: "John",
        family_name: "Doe",
      };

      mockReq.params.id = "507f1f77bcf86cd799439011";

      Author.findById = jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockAuthor),
      });

      await authorController.author_update_get(mockReq, mockRes, mockNext);

      expect(mockRes.render).toHaveBeenCalledWith("author_form", {
        title: "Update Author",
        author: mockAuthor,
      });
    });

    it("should call next with 404 error when author not found", async () => {
      mockReq.params.id = "507f1f77bcf86cd799439011";

      Author.findById = jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      await authorController.author_update_get(mockReq, mockRes, mockNext);

      expect(mockNext).toHaveBeenCalledWith(
        expect.objectContaining({
          message: "Author not found",
          status: 404,
        })
      );
    });
  });
});
