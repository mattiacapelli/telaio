ALTER TABLE "monte_ore" ADD COLUMN "progetto_id" uuid;--> statement-breakpoint
ALTER TABLE "monte_ore" ADD CONSTRAINT "monte_ore_progetto_id_progetti_id_fk" FOREIGN KEY ("progetto_id") REFERENCES "public"."progetti"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "monte_ore_progetto_idx" ON "monte_ore" USING btree ("progetto_id");