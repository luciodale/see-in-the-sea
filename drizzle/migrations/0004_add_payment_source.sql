-- utm_source the entrant arrived with, recorded on each payment (nullable)
ALTER TABLE `payments` ADD COLUMN `source` text;
