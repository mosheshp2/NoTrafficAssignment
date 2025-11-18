import { Injectable } from "@nestjs/common";
import { promises as fs } from "fs";
import { join } from "path";
import { Polygon } from "./interfaces/polygon.interface";
import { CreatePolygonDto } from "./dto/create-polygon.dto";

@Injectable()
export class PolygonsService {
  private readonly dataPath = join(process.cwd(), "polygons.json");
  private polygonsMemo?: Polygon[];

  async createPolygon(createPolygonDto: CreatePolygonDto): Promise<Polygon> {
    await this.sleep();

    const polygons = await this.getPolygons();

    const newPolygon: Polygon = {
      id: this.generateNextId(polygons),
      ...createPolygonDto,
    };

    await this.savePolygons([...polygons, newPolygon]);

    return newPolygon;
  }

  async deletePolygon(id: number): Promise<void> {
    await this.sleep(5000);

    const polygons = await this.getPolygons();
    const filteredPolygons = polygons.filter((p) => p.id !== id);

    await this.savePolygons(filteredPolygons);
  }

  async fetchAllPolygons(): Promise<Polygon[]> {
    await this.sleep(5000);

    return this.getPolygons();
  }

  private async getPolygons(): Promise<Polygon[]> {
    if (!this.polygonsMemo) {
      this.polygonsMemo = await this.loadPolygons();
    }
    return [...this.polygonsMemo];
  }

  private async loadPolygons(): Promise<Polygon[]> {
    try {
      const data = await fs.readFile(this.dataPath, "utf-8");
      return JSON.parse(data);
    } catch (error) {
      return [];
    }
  }

  private async savePolygons(polygons: Polygon[]): Promise<void> {
    this.polygonsMemo = polygons;
    await fs.writeFile(this.dataPath, JSON.stringify(polygons, null, 2));
  }

  private generateNextId(polygons: Polygon[]): number {
    if (polygons.length === 0) return 1;
    return Math.max(...polygons.map((p) => p.id)) + 1;
  }

  private sleep(time: number = 5000): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, time));
    //Promise.resolve(); //
  }
}
