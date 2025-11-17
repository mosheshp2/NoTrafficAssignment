import { Module } from "@nestjs/common";
import { PolygonsModule } from "./polygons/polygons.module";

@Module({
  imports: [PolygonsModule],
})
export class AppModule {}
