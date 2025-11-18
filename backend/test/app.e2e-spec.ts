import { Test, TestingModule } from "@nestjs/testing";
import { INestApplication } from "@nestjs/common";
import * as request from "supertest";
import { AppModule } from "./../src/app.module";
import { promises as fs } from "fs";
import { join } from "path";

jest.setTimeout(20000);

describe("PolygonsController (e2e)", () => {
  let app: INestApplication;
  const dataPath = join(process.cwd(), "polygons.json");

  beforeEach(async () => {
    await clearTestData();

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
    await clearTestData();
  });

  const clearTestData = async () => {
    try {
      await fs.unlink(dataPath);
    } catch (error) {
      // File doesn't exist, ignore
    }
  };

  describe("/polygons (POST)", () => {
    it("should create a new polygon", async () => {
      const createDto = {
        name: "Test Polygon",
        points: [
          [10, 20],
          [30, 40],
          [50, 60],
        ],
      };

      const response = await request(app.getHttpServer())
        .post("/polygons")
        .send(createDto)
        .expect(201);

      expect(response.body).toHaveProperty("id");
      expect(response.body.name).toBe(createDto.name);
      expect(response.body.points).toEqual(createDto.points);
    });

    it("should take at least 5 seconds to create", async () => {
      const createDto = {
        name: "Test Polygon",
        points: [
          [10, 20],
          [30, 40],
        ],
      };

      const startTime = Date.now();
      await request(app.getHttpServer())
        .post("/polygons")
        .send(createDto)
        .expect(201);
      const endTime = Date.now();

      const duration = endTime - startTime;
      expect(duration).toBeGreaterThanOrEqual(5000);
    });
  });

  describe("/polygons (GET)", () => {
    it("should return empty array when no polygons exist", async () => {
      const response = await request(app.getHttpServer())
        .get("/polygons")
        .expect(200);

      expect(response.body).toEqual([]);
    });

    it("should return all polygons", async () => {
      const polygon1 = {
        name: "Polygon 1",
        points: [
          [10, 20],
          [30, 40],
        ],
      };
      const polygon2 = {
        name: "Polygon 2",
        points: [
          [50, 60],
          [70, 80],
        ],
      };

      await request(app.getHttpServer()).post("/polygons").send(polygon1);

      await request(app.getHttpServer()).post("/polygons").send(polygon2);

      const response = await request(app.getHttpServer())
        .get("/polygons")
        .expect(200);

      expect(response.body).toHaveLength(2);
      expect(response.body[0].name).toBe(polygon1.name);
      expect(response.body[1].name).toBe(polygon2.name);
    });

    it("should take at least 5 seconds to fetch", async () => {
      const startTime = Date.now();
      await request(app.getHttpServer()).get("/polygons").expect(200);
      const endTime = Date.now();

      const duration = endTime - startTime;
      expect(duration).toBeGreaterThanOrEqual(5000);
    });
  });

  describe("/polygons/:id (DELETE)", () => {
    it("should delete a polygon", async () => {
      const createDto = {
        name: "Test Polygon",
        points: [
          [10, 20],
          [30, 40],
        ],
      };

      const createResponse = await request(app.getHttpServer())
        .post("/polygons")
        .send(createDto);

      const polygonId = createResponse.body.id;

      await request(app.getHttpServer())
        .delete(`/polygons/${polygonId}`)
        .expect(200);

      const getResponse = await request(app.getHttpServer())
        .get("/polygons")
        .expect(200);

      expect(getResponse.body).toHaveLength(0);
    });

    it("should take at least 5 seconds to delete", async () => {
      const createDto = {
        name: "Test Polygon",
        points: [
          [10, 20],
          [30, 40],
        ],
      };

      const createResponse = await request(app.getHttpServer())
        .post("/polygons")
        .send(createDto);

      const polygonId = createResponse.body.id;

      const startTime = Date.now();
      await request(app.getHttpServer())
        .delete(`/polygons/${polygonId}`)
        .expect(200);
      const endTime = Date.now();

      const duration = endTime - startTime;
      expect(duration).toBeGreaterThanOrEqual(5000);
    });
  });

  describe("Persistence", () => {
    it("should persist polygons after restart", async () => {
      const createDto = {
        name: "Persisted Polygon",
        points: [
          [10, 20],
          [30, 40],
        ],
      };

      await request(app.getHttpServer()).post("/polygons").send(createDto);

      await app.close();

      const moduleFixture: TestingModule = await Test.createTestingModule({
        imports: [AppModule],
      }).compile();

      app = moduleFixture.createNestApplication();
      await app.init();

      const response = await request(app.getHttpServer())
        .get("/polygons")
        .expect(200);

      expect(response.body).toHaveLength(1);
      expect(response.body[0].name).toBe(createDto.name);
    });
  });
});
