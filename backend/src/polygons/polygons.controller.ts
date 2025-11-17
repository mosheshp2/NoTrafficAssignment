import { Controller, Get, Post, Delete, Body, Param } from "@nestjs/common";
import { PolygonsService } from "./polygons.service";
import { CreatePolygonDto } from "./dto/create-polygon.dto";
import { Polygon } from "./interfaces/polygon.interface";

@Controller("polygons")
export class PolygonsController {
  constructor(private readonly polygonsService: PolygonsService) {}

  @Post()
  async create(@Body() createPolygonDto: CreatePolygonDto): Promise<Polygon> {
    return this.polygonsService.createPolygon(createPolygonDto);
  }

  @Delete(":id")
  async delete(@Param("id") id: string): Promise<void> {
    return this.polygonsService.deletePolygon(parseInt(id, 10));
  }

  @Get()
  async fetchAll(): Promise<Polygon[]> {
    return this.polygonsService.fetchAllPolygons();
  }
}
