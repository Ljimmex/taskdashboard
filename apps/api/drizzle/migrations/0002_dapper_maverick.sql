CREATE TABLE "billing_checkout_logs" (
	"id" text PRIMARY KEY NOT NULL,
	"workspace_id" text NOT NULL,
	"plan" varchar(50) NOT NULL,
	"billing_period" varchar(20) NOT NULL,
	"ip_address" varchar(45) NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "created_ip" varchar(45);--> statement-breakpoint
ALTER TABLE "billing_checkout_logs" ADD CONSTRAINT "billing_checkout_logs_workspace_id_workspaces_id_fk" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "billing_checkout_logs_ip_created_idx" ON "billing_checkout_logs" USING btree ("ip_address","created_at");--> statement-breakpoint
CREATE INDEX "users_created_ip_idx" ON "users" USING btree ("created_ip");