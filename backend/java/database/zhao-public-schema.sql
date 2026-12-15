-- 姓名：赵士渤；学号：24001050205；时间：2026-12-15
-- Public catalog snapshot only. No users, password hashes, orders, reviews, uploads or optional examples.
-- Create an EMPTY database and configure the application locally. Do not import into an existing user database.
-- Use Flyway on the empty database first, then import ONLY the data file below.

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `zhao_users` (
  `zhao_id` varchar(64) NOT NULL,
  `zhao_username` varchar(32) NOT NULL,
  `zhao_email` varchar(100) DEFAULT NULL,
  `zhao_display_name` varchar(32) NOT NULL,
  `zhao_password_hash` varchar(100) NOT NULL,
  `zhao_role` varchar(10) NOT NULL DEFAULT 'user',
  `zhao_active` tinyint(1) NOT NULL DEFAULT '1',
  `zhao_created_at` datetime(3) NOT NULL,
  PRIMARY KEY (`zhao_id`),
  UNIQUE KEY `zhao_username` (`zhao_username`),
  UNIQUE KEY `zhao_email` (`zhao_email`),
  CONSTRAINT `zhao_user_role` CHECK ((`zhao_role` in (_utf8mb4'user',_utf8mb4'admin')))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `zhao_categories` (
  `zhao_id` varchar(64) NOT NULL,
  `zhao_name` varchar(40) NOT NULL,
  `zhao_sort` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`zhao_id`),
  UNIQUE KEY `zhao_name` (`zhao_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `zhao_venues` (
  `zhao_id` varchar(64) NOT NULL,
  `zhao_type` varchar(10) NOT NULL,
  `zhao_name` varchar(150) NOT NULL,
  `zhao_city` varchar(40) NOT NULL,
  `zhao_district` varchar(40) NOT NULL DEFAULT '',
  `zhao_brand` varchar(40) NOT NULL DEFAULT '',
  `zhao_address` varchar(300) NOT NULL,
  `zhao_hours` varchar(100) NOT NULL DEFAULT '',
  `zhao_description` text NOT NULL,
  `zhao_source_url` varchar(1000) NOT NULL,
  PRIMARY KEY (`zhao_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `zhao_events` (
  `zhao_id` varchar(64) NOT NULL,
  `zhao_category` varchar(64) NOT NULL,
  `zhao_venue_id` varchar(64) DEFAULT NULL,
  `zhao_kind` varchar(10) NOT NULL,
  `zhao_title` varchar(200) NOT NULL,
  `zhao_tag` varchar(30) NOT NULL,
  `zhao_image` varchar(150) NOT NULL,
  `zhao_price` decimal(10,2) NOT NULL DEFAULT '0.00',
  `zhao_price_known` tinyint(1) NOT NULL DEFAULT '1',
  `zhao_city` varchar(40) NOT NULL DEFAULT '',
  `zhao_venue` varchar(150) NOT NULL DEFAULT '',
  `zhao_date` date DEFAULT NULL,
  `zhao_schedule` varchar(200) NOT NULL DEFAULT '',
  `zhao_description` text NOT NULL,
  `zhao_badge` varchar(30) NOT NULL DEFAULT '',
  `zhao_stock` int NOT NULL DEFAULT '0',
  `zhao_sale_enabled` tinyint(1) NOT NULL DEFAULT '0',
  `zhao_source_url` varchar(1000) NOT NULL,
  `zhao_official_url` varchar(1000) NOT NULL DEFAULT '',
  `zhao_source_note` varchar(500) NOT NULL,
  `zhao_created_at` datetime(3) NOT NULL,
  PRIMARY KEY (`zhao_id`),
  KEY `zhao_venue_id` (`zhao_venue_id`),
  KEY `zhao_event_category` (`zhao_category`,`zhao_kind`),
  KEY `zhao_event_city` (`zhao_city`),
  CONSTRAINT `zhao_events_ibfk_1` FOREIGN KEY (`zhao_category`) REFERENCES `zhao_categories` (`zhao_id`),
  CONSTRAINT `zhao_events_ibfk_2` FOREIGN KEY (`zhao_venue_id`) REFERENCES `zhao_venues` (`zhao_id`),
  CONSTRAINT `zhao_event_price` CHECK ((`zhao_price` >= 0)),
  CONSTRAINT `zhao_event_stock` CHECK ((`zhao_stock` >= 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `zhao_banners` (
  `zhao_id` varchar(64) NOT NULL,
  `zhao_title` varchar(100) NOT NULL,
  `zhao_image` varchar(150) NOT NULL,
  `zhao_event_id` varchar(64) NOT NULL,
  `zhao_sort` int NOT NULL DEFAULT '0',
  `zhao_active` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`zhao_id`),
  KEY `zhao_event_id` (`zhao_event_id`),
  CONSTRAINT `zhao_banners_ibfk_1` FOREIGN KEY (`zhao_event_id`) REFERENCES `zhao_events` (`zhao_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `zhao_orders` (
  `zhao_id` varchar(64) NOT NULL,
  `zhao_user_id` varchar(64) NOT NULL,
  `zhao_event_id` varchar(64) NOT NULL,
  `zhao_title` varchar(200) NOT NULL,
  `zhao_image` varchar(150) NOT NULL,
  `zhao_quantity` int NOT NULL,
  `zhao_unit_price` decimal(10,2) NOT NULL,
  `zhao_amount` decimal(12,2) NOT NULL,
  `zhao_status` varchar(16) NOT NULL DEFAULT 'submitted',
  `zhao_request_key` varchar(64) NOT NULL,
  `zhao_note` varchar(500) NOT NULL DEFAULT '',
  `zhao_created_at` datetime(3) NOT NULL,
  `zhao_updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`zhao_id`),
  UNIQUE KEY `zhao_order_idempotency` (`zhao_user_id`,`zhao_request_key`),
  KEY `zhao_event_id` (`zhao_event_id`),
  KEY `zhao_order_user_time` (`zhao_user_id`,`zhao_created_at`),
  CONSTRAINT `zhao_orders_ibfk_1` FOREIGN KEY (`zhao_user_id`) REFERENCES `zhao_users` (`zhao_id`),
  CONSTRAINT `zhao_orders_ibfk_2` FOREIGN KEY (`zhao_event_id`) REFERENCES `zhao_events` (`zhao_id`),
  CONSTRAINT `zhao_order_quantity` CHECK ((`zhao_quantity` between 1 and 6)),
  CONSTRAINT `zhao_order_status` CHECK ((`zhao_status` in (_utf8mb4'submitted',_utf8mb4'confirmed',_utf8mb4'completed',_utf8mb4'cancelled')))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `zhao_reviews` (
  `zhao_id` varchar(64) NOT NULL,
  `zhao_order_id` varchar(64) NOT NULL,
  `zhao_user_id` varchar(64) NOT NULL,
  `zhao_event_id` varchar(64) NOT NULL,
  `zhao_rating` int NOT NULL,
  `zhao_content` varchar(1000) NOT NULL,
  `zhao_created_at` datetime(3) NOT NULL,
  PRIMARY KEY (`zhao_id`),
  UNIQUE KEY `zhao_order_id` (`zhao_order_id`),
  KEY `zhao_user_id` (`zhao_user_id`),
  KEY `zhao_review_event` (`zhao_event_id`,`zhao_created_at`),
  CONSTRAINT `zhao_reviews_ibfk_1` FOREIGN KEY (`zhao_order_id`) REFERENCES `zhao_orders` (`zhao_id`),
  CONSTRAINT `zhao_reviews_ibfk_2` FOREIGN KEY (`zhao_user_id`) REFERENCES `zhao_users` (`zhao_id`),
  CONSTRAINT `zhao_reviews_ibfk_3` FOREIGN KEY (`zhao_event_id`) REFERENCES `zhao_events` (`zhao_id`),
  CONSTRAINT `zhao_review_rating` CHECK ((`zhao_rating` between 1 and 5))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `zhao_favorites` (
  `zhao_id` varchar(64) NOT NULL,
  `zhao_user_id` varchar(64) NOT NULL,
  `zhao_event_id` varchar(64) NOT NULL,
  PRIMARY KEY (`zhao_id`),
  UNIQUE KEY `zhao_favorite_pair` (`zhao_user_id`,`zhao_event_id`),
  KEY `zhao_event_id` (`zhao_event_id`),
  CONSTRAINT `zhao_favorites_ibfk_1` FOREIGN KEY (`zhao_user_id`) REFERENCES `zhao_users` (`zhao_id`) ON DELETE CASCADE,
  CONSTRAINT `zhao_favorites_ibfk_2` FOREIGN KEY (`zhao_event_id`) REFERENCES `zhao_events` (`zhao_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `zhao_files` (
  `zhao_id` varchar(64) NOT NULL,
  `zhao_user_id` varchar(64) NOT NULL,
  `zhao_filename` varchar(150) NOT NULL,
  `zhao_size` bigint NOT NULL,
  `zhao_created_at` datetime(3) NOT NULL,
  PRIMARY KEY (`zhao_id`),
  UNIQUE KEY `zhao_filename` (`zhao_filename`),
  KEY `zhao_user_id` (`zhao_user_id`),
  CONSTRAINT `zhao_files_ibfk_1` FOREIGN KEY (`zhao_user_id`) REFERENCES `zhao_users` (`zhao_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `zhao_videos` (
  `zhao_id` varchar(64) NOT NULL,
  `zhao_title` varchar(200) NOT NULL,
  `zhao_description` text NOT NULL,
  `zhao_filename` varchar(150) NOT NULL,
  `zhao_poster` varchar(150) NOT NULL,
  `zhao_source_url` varchar(1000) NOT NULL,
  `zhao_creator` varchar(200) NOT NULL,
  `zhao_license` varchar(200) NOT NULL,
  `zhao_license_url` varchar(1000) NOT NULL,
  `zhao_active` tinyint(1) NOT NULL DEFAULT '1',
  `zhao_sort` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`zhao_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `zhao_sample_orders` (
  `zhao_id` varchar(64) NOT NULL,
  `zhao_title` varchar(200) NOT NULL,
  `zhao_participant` varchar(60) NOT NULL,
  `zhao_quantity` int NOT NULL,
  `zhao_unit_price` decimal(10,2) NOT NULL,
  `zhao_status` varchar(20) NOT NULL,
  `zhao_note` varchar(500) NOT NULL,
  PRIMARY KEY (`zhao_id`),
  CONSTRAINT `zhao_sample_price` CHECK ((`zhao_unit_price` >= 0)),
  CONSTRAINT `zhao_sample_quantity` CHECK ((`zhao_quantity` between 1 and 6)),
  CONSTRAINT `zhao_sample_status` CHECK ((`zhao_status` in (_utf8mb4'submitted',_utf8mb4'confirmed',_utf8mb4'completed',_utf8mb4'cancelled')))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `zhao_sample_reviews` (
  `zhao_id` varchar(64) NOT NULL,
  `zhao_order_id` varchar(64) NOT NULL,
  `zhao_rating` int NOT NULL,
  `zhao_content` varchar(1000) NOT NULL,
  PRIMARY KEY (`zhao_id`),
  UNIQUE KEY `zhao_order_id` (`zhao_order_id`),
  CONSTRAINT `zhao_sample_reviews_ibfk_1` FOREIGN KEY (`zhao_order_id`) REFERENCES `zhao_sample_orders` (`zhao_id`),
  CONSTRAINT `zhao_sample_rating` CHECK ((`zhao_rating` between 1 and 5))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;
