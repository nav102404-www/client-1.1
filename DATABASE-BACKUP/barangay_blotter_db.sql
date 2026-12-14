-- MariaDB dump 10.19  Distrib 10.4.32-MariaDB, for Win64 (AMD64)
--
-- Host: 127.0.0.1    Database: barangay_blotter_db
-- ------------------------------------------------------
-- Server version	10.4.32-MariaDB

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `barangay_blotter_db`
--

/*!40000 DROP DATABASE IF EXISTS `barangay_blotter_db`*/;

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `barangay_blotter_db` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */;

USE `barangay_blotter_db`;

--
-- Table structure for table `cache`
--

DROP TABLE IF EXISTS `cache`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `cache` (
  `key` varchar(255) NOT NULL,
  `value` mediumtext NOT NULL,
  `expiration` int(11) NOT NULL,
  PRIMARY KEY (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cache`
--

LOCK TABLES `cache` WRITE;
/*!40000 ALTER TABLE `cache` DISABLE KEYS */;
/*!40000 ALTER TABLE `cache` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cache_locks`
--

DROP TABLE IF EXISTS `cache_locks`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `cache_locks` (
  `key` varchar(255) NOT NULL,
  `owner` varchar(255) NOT NULL,
  `expiration` int(11) NOT NULL,
  PRIMARY KEY (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cache_locks`
--

LOCK TABLES `cache_locks` WRITE;
/*!40000 ALTER TABLE `cache_locks` DISABLE KEYS */;
/*!40000 ALTER TABLE `cache_locks` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `failed_jobs`
--

DROP TABLE IF EXISTS `failed_jobs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `failed_jobs` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `uuid` varchar(255) NOT NULL,
  `connection` text NOT NULL,
  `queue` text NOT NULL,
  `payload` longtext NOT NULL,
  `exception` longtext NOT NULL,
  `failed_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `failed_jobs_uuid_unique` (`uuid`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `failed_jobs`
--

LOCK TABLES `failed_jobs` WRITE;
/*!40000 ALTER TABLE `failed_jobs` DISABLE KEYS */;
/*!40000 ALTER TABLE `failed_jobs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `incident_records`
--

DROP TABLE IF EXISTS `incident_records`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `incident_records` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `case_number` varchar(30) NOT NULL,
  `incident_type` varchar(50) NOT NULL,
  `incident_type_other` varchar(100) DEFAULT NULL,
  `complainant_name` varchar(100) NOT NULL,
  `respondent_name` varchar(100) DEFAULT NULL,
  `contact_number` text DEFAULT NULL,
  `location_municipality` varchar(100) NOT NULL DEFAULT '',
  `location_barangay` varchar(100) NOT NULL DEFAULT '',
  `location_purok` varchar(100) NOT NULL,
  `location_sitio` varchar(100) NOT NULL DEFAULT '',
  `incident_date` date NOT NULL,
  `resolution_status` varchar(30) NOT NULL DEFAULT 'Pending',
  `priority` varchar(20) NOT NULL DEFAULT 'Medium',
  `mediation_date` date DEFAULT NULL,
  `recorded_by` varchar(100) DEFAULT NULL,
  `created_by_user_id` bigint(20) unsigned DEFAULT NULL,
  `narrative` longtext NOT NULL,
  `integrity_hash` varchar(64) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `incident_records_case_number_unique` (`case_number`),
  KEY `incident_records_resolution_status_index` (`resolution_status`),
  KEY `incident_records_incident_date_index` (`incident_date`),
  KEY `incident_records_priority_index` (`priority`),
  KEY `incident_records_created_by_user_id_foreign` (`created_by_user_id`),
  CONSTRAINT `incident_records_created_by_user_id_foreign` FOREIGN KEY (`created_by_user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `incident_records`
--

LOCK TABLES `incident_records` WRITE;
/*!40000 ALTER TABLE `incident_records` DISABLE KEYS */;
INSERT INTO `incident_records` VALUES (1,'BLT-2026-001','Noise Complaint',NULL,'Maria Lourdes Santos','Roberto Mendoza','eyJpdiI6IkFBbEJpZ0RHRTFRVTNlN211VTh0MVE9PSIsInZhbHVlIjoid3RjSnZ2eklnK052V1ZyUUc0R2VzQT09IiwibWFjIjoiNzg2OWY3ZjFjM2ZiYjhmMjdhZDAwZjI5ZDFhYmI4YTQ4YjMyOTVkMzU1ZjhhMDk5ZDEwOTM5ZGFhMzgyY2QwYiIsInRhZyI6IiJ9','Calamba City','Brgy. Poblacion 1','Purok 1 - Mabini St.','Sitio Silangan','2026-01-14','Pending','Low','2026-01-16','Brgy. Sec. Elena M. Cruz',1,'eyJpdiI6Ikx4eURkTnNxZVpqUHAyNnh2TmNxQmc9PSIsInZhbHVlIjoiUEdLVVI2OXQwMGUzSE9wUDBGbnBxdW81VE9EVkNPVG1RU1Z3OE5BVGFiZjNsUmZER1dVTkFyVnd1cnFPYU9zbm03dTF0bCtwejlJeUE2RVFPbmdvTmxwSlA0U2t3b051czkvZUlIaWx6L0UyZjgycE9jVGR3a0dtUWRvcXZ4SEY4V0Q5SjRFRlVYV2RDck1vVEtJUG5wa2lZSGhkKy9ZWXczditnR0Q5cUdNWXh6cWxqUjBHbXhkNjlLaVRQN0VlUEs2Q3NYNDBTYnZYcGxjYnJoNWpsK3hMMll4YWkyYy9ucXZXV1R4bGlya1NaMzRIQ3hPOFloVE0rV3d4M2ErbjhTVkdIaGc3OGF1bnpvYXpEYmdpU2VhcEkyVnZ5VTRGczkySnhEdm1lMEdwTDBuWC9TU01TNXpNZEgwMWxYME1DbEV5bEhtY0VGQmsveFpyU3haaVhWYlJFRkZPOUNlUVhQRytOMG1IcW9pZGlEeVNCSlJSVFBrN0JTcmRJSFRJWXJFZVR2UzM0c0dhL3hEaXY1RWhlQktrUTBpRU5WcWJTZnJ6aS9ZdWpHTnJSK1dhSHdsQ3BOQnNNUlh2VjFubCIsIm1hYyI6ImY3Y2Y4Nzk2MWJiNGI0N2VjMjg1M2Q0YWE0NTdjNGQ2ZjBkNWJiZWY4NjBiM2QwMzBmYWMwYzViOTg5Y2EyODEiLCJ0YWciOiIifQ==','0603ca19a2c565c330de40dcbba6b524e0aa63303cb91cd885548245428ed97b','2026-12-13 16:32:30','2026-12-13 19:47:13'),(2,'BLT-2026-002','Property Dispute',NULL,'Eduardo Villanueva','Danilo Reyes','eyJpdiI6IkxRNm1aVzlzbWpiMVYySkxIeVkvaFE9PSIsInZhbHVlIjoiajBNSGRya0kxcnVTbWg2bzY2S3JSdz09IiwibWFjIjoiMzhmNjE4NDBiMzFlMTc1YWU5YjY1MjZkOGJlZmMxMWE5ZDZlOTNhNzYxMGE1ZDg4ZmFlMDQyMmFhZjczNzY5YiIsInRhZyI6IiJ9','Calamba City','Brgy. San Isidro','Purok 2 - Rizal Ave.','Sitio Maligaya','2026-01-27','For Mediation','High','2026-04-08','Kagawad Mario Dela Rosa',1,'eyJpdiI6Ikc1USswcTJaTEYvN01zbDZuQ2ZJV0E9PSIsInZhbHVlIjoiQ2NGaEJiRHQyNzhuUTVuTjc2V2lyV25yZEFGNlo2dE5sM2s4UHpIQng2RW1JTjJBSFJkZVA0eDZmb2Z3VWVZT3JiWFdxSWlGcktTdTlpUkcxSnJLNTlsdXJ5SUYreHgvb0N5bFR3ZHpMZlR1Z1h5c1M2SGYxVm5adXhFMWhrM0JyMjQ2WnJ4OGt0RGZiUkpBakMzUzJSa2NJaHlHSU9rbXk4bXZZQnQzaTB6MVM3eEU0Sy9WRkZDVXRrS3R2ZnhDMTROWFFRSGN1QldTbkxDTFJwNFNrUnd3WkFLa1JBMndoRlZUK1NFL2FGK3Fzc0huenp1aVBYdEV0cFFFNE95UWsrY0taT2tGUFdNNjVyRjA5T25rcGZxVmtWaU1uTjVHbWxhZWVXNGFzWXZFOGhveWZWNW9aSnJoQXk0WFhUeEFqY3ZGT1gxeGoySFRvR3I3U1FSUnBsYkM2cmNqSFZEcXkxTzI5VW5TKzM4elV3N2NLcXJnRkdITEhtT3N5NHZYY096ZGdZbkJlQ3UyK2ZCQVZhUnRrT2tNaHBuOWhZZUtFd001SFNObGZ4cnBmU0J4WXZrb2NoOVEweWljZVBWeDN3NFdIL0Y0bk95NUVkT0lBMEtpdld4dDR3aGRuOHNpMTAvYi82SnJiWnc9IiwibWFjIjoiZjA5ZTExOTY4ZDBhMGY1NTY4YjUwZWVmYzdiMzVmZTdmZjA1ZTNiMDkwODEyNmUwYzIzYjYwMWM0MTY0N2M5ZCIsInRhZyI6IiJ9','7d9c830fc4baad61dec64bb07a4cf15f37b137488680ec6c4914367c3d23096e','2026-12-13 16:32:30','2026-12-13 17:32:33'),(3,'BLT-2026-003','Theft / Lost Item',NULL,'Clarissa Bautista',NULL,'eyJpdiI6Ik9yNHhvYWhJbmozOWRYa3hucys0Vmc9PSIsInZhbHVlIjoiYnBDN2VEMk9pSUJSSlpnck5xUmpaUT09IiwibWFjIjoiYTZhZGQwNmI1MGI3YzM2NzFkMWZmYzBlNjgwN2U3NmY5ZGNhOTE5MGQ5MDY0YmYyMTBhNmI1MmU5ODcwYzkzZCIsInRhZyI6IiJ9','Santa Rosa City','Brgy. Balibago','Purok 3 - Sampaguita Lane','Sitio Bagong Buhay','2026-02-09','Referred to PNP','Urgent',NULL,'Desk Officer Ramon D. Aguilar',1,'eyJpdiI6InRBUWptVUpjMjVwK3VEaFdJa2pScHc9PSIsInZhbHVlIjoiRFhxYXNydnFyRStRbEY0V1M3M3llUkRBRlJQNGZDNFdWVFY2L09xMjkrRUFkL0kyb1R4TDMraEcrUWlYby9SaEZJRXNxZXhQd1dzN1FpR3Fvbk42VjlRNWFhek5QTnArcjBmVkQrUVNMa3BRZndSN1A1VVVzRDUrckFxZmJNbkN0MFVwV0ZxbzhLbVB5R3dGWDVaWmxIWDd4MVNyZmFKU21zRzI5OEszSVR3RDc4STN1M0hLZi80a0J4b0hOQVVtYnNELzQ1YkQwTVF6ck5TS0FvUnROQlJoa2NSWVpFQVk3a2pIR2I1dzQ1eFNQVHFMOEdhUE5jYWI0UU9mdUEzZmN6K2tJVzI2WGY2Y3dYQVpLN0VCRENReVU0SjNuNEZEUnRFVHNudTZyVEhvRmtkMzNpRHcwWVNueS9USjFobUNCRnQ3OXgvb1BqUE13KzVWRVV4UDdYRlVKME4wUnpMeDFYSm1GV2wvUC9wdlVNQVVRTEI5QmxxVGdZZGJMYmp4QjRSL3VUNEdNVWU5Nm5uaXlya0FhZjUxS3AxM3pra0hEcjRCRkhWUW5Qd1JyenNVVmhUTjJVdzlGemdMSCs0blI3UVNRbWNqNzVFa3ZQclMrR05rL3ZsYjA5VUZkOUFDL0hvd2Y2SVN5TE09IiwibWFjIjoiYWVkZGZlMTgxNTBkYTk0MDVlZDdhMDJkYzBkOTAzNTQwMmFkMTA3ZTY2M2ZlNjk3MjI2YmY4OWE1NTZkNmY3MCIsInRhZyI6IiJ9','355a4beef86c2208bc31cd1ff5f6d67dc624362bd7d66e28390ae79cbd5fb30d','2026-12-13 16:32:30','2026-12-13 17:32:33'),(4,'BLT-2026-004','Traffic / Parking',NULL,'Nestor Dalisay','Alvin Cruz','eyJpdiI6IkZnbTJMcXV4YUZwelNtbVlVTlpnd3c9PSIsInZhbHVlIjoiU2tmaUlMTjMxVk1BRExQSGJKSHlPUT09IiwibWFjIjoiNzM3ODI0YWQzMWE5MTUyZmYwMDM1OGQ2ZDQ0N2ZlYmUxMmM4NTQ0NTRiNGU5Mjk3NjRjMDM5Y2VlNjUxNmFiYyIsInRhZyI6IiJ9','San Pedro City','Brgy. Nueva','Purok 4 - Bonifacio Ext.','Sitio Centro','2026-02-22','Pending','Medium','2026-02-24','Kagawad Mario Dela Rosa',1,'eyJpdiI6IlduaFFZc3FGbXg1Vit1WnIrTjF2bEE9PSIsInZhbHVlIjoiMUx4TUlEaEcySzJvOXBCV3BKNXFtOGM4THRXRDhJMGh0alpiVklNWkIvVGQrRlhaczJpTmx5dHIvVWxLUkQ4NlRTS0g1dDkvQnd2UVNmaGZDSE1WbUJ2bGQ2TnhXK0tKYzhmR1NFV0R1RlZFZXlNbHEvelc3c29pK1ovYmJDMnhVR2dGZ2tTd2VCaitmL1g5MjlRNUdERWN2WDFFODZqZjMvalZkSGlGVXVOVnNHekxQMjhTTDhKWjJuSUY5K0dTUVVHak5yb1lQNWdnNVBPdyt0VE44TnRRTTdGQXFCelVrNldhQ3IvQzBSc1NJVzVmc3A1Q2VLOFNjZldkMnBjZHpQQzZVOVBlck56emZ4bnFGbVBKdnpNZjV3RytKMTFkS0h4aGtrV0IyYnF4YU0zOWo1NlkreWZQZTNVNXVxUEcvMkFhdm9PQnhGUldnc3B3OHliYURCOGVBcWJmNTFqbHJkMGR3REpKbFRYRkFqa1RadDB2MGFVWGNFRGlRcGNUVS9OeTZBV3FlVDQyTGcrSlgyVytWQnUybVByU1lWRE5OY045eDVJMWphK0ozejhiWG5TSWcxVS9ZaWtJUHMxdiIsIm1hYyI6IjAwNzJjZGE2NmRkYTAwYzQ2ZWQyOTkyZDliMjUzYTgwMThjM2E3YjA3ZjNmM2U1N2VkZDI3NTg5NjA3MmRlOGEiLCJ0YWciOiIifQ==','d1369322e88e8655a2df41f39aaeca1712c3eb92ce10ca70e58071fb928fc61c','2026-12-13 16:32:30','2026-12-13 19:47:13'),(5,'BLT-2026-005','Noise Complaint',NULL,'Teresita Aquino','Mark Anthony Ramos','eyJpdiI6IllyR0VkaW5tclRPVkIrSEh5c0dvVmc9PSIsInZhbHVlIjoiTncwZGs2MWVHeWxXLytUV1czNEVSUT09IiwibWFjIjoiNTg0M2NhMTM0YWNiNDFkMjc2YTU1ZDU2MzRkMWNhOWI4ZjU1MGZhMGFlY2MxZDVlNzQxZmM5OTYxZjRjNGVlZCIsInRhZyI6IiJ9','Calamba City','Brgy. Real','Purok 5 - Narra Compound','Sitio Riverside','2026-03-06','Pending','Medium',NULL,'Brgy. Sec. Elena M. Cruz',1,'eyJpdiI6Ik5mVUxqNUoraytyTUNZeWhObWxjQUE9PSIsInZhbHVlIjoicURRTmo4WnpGY2ZWVEU5SHYzdFNEVEpYWWh0cDQ3Z3FZQWlBdGlGN2xmRDVNTS9FZlhUTW1GbXVOYjdhQlYrZnQ0UWdOdldjL2l0Q25jWHJIRTl0M1N4OWNsVkh4eGVOcXhVZFZnUGwxVnlWcGRSWHV2Vm0yVkN5aXBhaE1nTkp6UDVmOGw1R1hQLzhqZ1BvV2ZSZklxbnVXckIxVU1mQlpmU3hCSzQ5QW9sdmE0Q0lHU2dxaGFBTDB3M0lFNkpoRXFvY3hLVklRdHIwSVkyV3lkOWtsUThvcTErR2QrZ1MxU0E0MUhvUE10SXp6cjFOOG5tSWpjdVFFZ2xTVmllWHA0Sy9sYVNRbG1MOTdBS2NnUHladmlOY1hHcjNGc2t2YjJuaWpYRlo5bnJPVkhDbE5sVDJWVGVBQW4wL3JZQzYxaEVZdm1WUUZUdXUzY1EwcEwrR0kwajFDNWtmNmdMOUJYU25lblMwN0NtQlpNYzgzN1BmN1JUK0pZMHpEbmdzIiwibWFjIjoiNjM3MzZkMDRlOGQ4MTI0MDZhY2JmMTI2ZjE1NjllMTdmYzhiYWZlMmY1MWFkODRhYWU0NGVmNDM5MTM1YjE3YiIsInRhZyI6IiJ9','788451dc60650c7a4e0283ca56fdc12db9b5a61a66cccf2383fe4b7bf0aed3f4','2026-12-13 16:32:30','2026-12-13 17:32:33'),(6,'BLT-2026-006','Noise Complaint',NULL,'Jocelyn Navarrol','Ernesto Pascual','eyJpdiI6IkhRME1mbGR0T0ZoRWVWN1lFVGh5b1E9PSIsInZhbHVlIjoiRlVuMFA4V2tGU2UvYllPMUpTNEFYZz09IiwibWFjIjoiOWY1OTllMTVhMWY3YzBiZTExNjIwNzU1M2YyYjgzODg5Mjk3NDBiNjgzNzAwNzU3OGUyZTI3ZDNlYmM4OTQwZSIsInRhZyI6IiJ9','Calamba City','Brgy. Crossing','Purok 6 - Market Road','Sitio Palengke','2026-03-19','Pending','High',NULL,'Desk Officer Ramon D. Aguilar',1,'eyJpdiI6IlhzejVhSjFvbnU5Ynl0dDJyM0RnaVE9PSIsInZhbHVlIjoiNUtCQk9XREozY0ZnRVVjT0lnTUFteHRuellrcng4TExYM08rR2NGckduaFBZQWdNUEVmME10b090V1FZZGx5alplakpObG14YlMrMEJ5ZzA0VXdOOUlkTGU5VDVZendsSDB5RjVVT1drbDVtUnNQTUpHOFgwR1lMUFp5Z0hRVEdwT0N2aTVycEVwbEpRc1pGSGFDeXZCWFUwZ1ZjQmJWckxHV0g3UjRwdU41dGt0OXIxMG9CdzlMUjJ4SDlleFR2NUJ3bWU5cXlablFncHZ5UVljaTc4d2JKcyt2cjRxUVNkMUp3OGJBVUhleTJmMGEyR3NnVGs0YWYwdGxUNkw3djNpN011c1NCYnBrVDJQYXNlWG0vUHl5UnVaYnllNGpOOGhweHZPRlhXZkRQVGE1OHB0bCtWaFdVLy8vZWl6Ni83ZTlRclNhYmZPdzV2b0UwTzRqeThaN3hac1d0ajdrQnBvWkFlT0RpZXBKVldYbk50YU1uVFVnWEdkNGd3K0FIQmNYaTRhMmh5dVAyN3RDYnJXRE1ndz09IiwibWFjIjoiN2E2ZWJmMDQyZWYxZTQ1ZTAxZGNlOWVlZWQ5MjRhNzNkZDA1MDM5YWQ2N2E4OWI4ODNmYTM0OGY5NzY5NWY3NiIsInRhZyI6IiJ9','dbe7330e2e30faae4fde02b1a2f4497dc2ca8b5e96e0f2efedaf9dbf29fd3d0a','2026-12-13 16:32:30','2026-12-13 18:31:50');
/*!40000 ALTER TABLE `incident_records` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `job_batches`
--

DROP TABLE IF EXISTS `job_batches`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `job_batches` (
  `id` varchar(255) NOT NULL,
  `name` varchar(255) NOT NULL,
  `total_jobs` int(11) NOT NULL,
  `pending_jobs` int(11) NOT NULL,
  `failed_jobs` int(11) NOT NULL,
  `failed_job_ids` longtext NOT NULL,
  `options` mediumtext DEFAULT NULL,
  `cancelled_at` int(11) DEFAULT NULL,
  `created_at` int(11) NOT NULL,
  `finished_at` int(11) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `job_batches`
--

LOCK TABLES `job_batches` WRITE;
/*!40000 ALTER TABLE `job_batches` DISABLE KEYS */;
/*!40000 ALTER TABLE `job_batches` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `jobs`
--

DROP TABLE IF EXISTS `jobs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `jobs` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `queue` varchar(255) NOT NULL,
  `payload` longtext NOT NULL,
  `attempts` tinyint(3) unsigned NOT NULL,
  `reserved_at` int(10) unsigned DEFAULT NULL,
  `available_at` int(10) unsigned NOT NULL,
  `created_at` int(10) unsigned NOT NULL,
  PRIMARY KEY (`id`),
  KEY `jobs_queue_index` (`queue`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `jobs`
--

LOCK TABLES `jobs` WRITE;
/*!40000 ALTER TABLE `jobs` DISABLE KEYS */;
/*!40000 ALTER TABLE `jobs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `migrations`
--

DROP TABLE IF EXISTS `migrations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `migrations` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `migration` varchar(255) NOT NULL,
  `batch` int(11) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `migrations`
--

LOCK TABLES `migrations` WRITE;
/*!40000 ALTER TABLE `migrations` DISABLE KEYS */;
INSERT INTO `migrations` VALUES (1,'0001_01_01_000000_create_users_table',1),(2,'0001_01_01_000001_create_cache_table',1),(3,'0001_01_01_000002_create_jobs_table',1),(4,'2026_12_14_000001_create_incident_records_table',1),(5,'2026_12_14_000002_add_detailed_fields_to_incident_records_table',2),(6,'2026_12_14_000003_add_security_and_rbac_columns',3);
/*!40000 ALTER TABLE `migrations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `password_reset_tokens`
--

DROP TABLE IF EXISTS `password_reset_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `password_reset_tokens` (
  `email` varchar(255) NOT NULL,
  `token` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `password_reset_tokens`
--

LOCK TABLES `password_reset_tokens` WRITE;
/*!40000 ALTER TABLE `password_reset_tokens` DISABLE KEYS */;
/*!40000 ALTER TABLE `password_reset_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `security_audit_logs`
--

DROP TABLE IF EXISTS `security_audit_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `security_audit_logs` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned DEFAULT NULL,
  `actor_name` varchar(100) NOT NULL,
  `actor_role` varchar(30) NOT NULL DEFAULT 'guest',
  `event_type` varchar(50) NOT NULL,
  `target_reference` varchar(80) DEFAULT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` varchar(255) DEFAULT NULL,
  `details` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `security_audit_logs_user_id_foreign` (`user_id`),
  KEY `security_audit_logs_event_type_index` (`event_type`),
  KEY `security_audit_logs_created_at_index` (`created_at`),
  CONSTRAINT `security_audit_logs_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=53 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `security_audit_logs`
--

LOCK TABLES `security_audit_logs` WRITE;
/*!40000 ALTER TABLE `security_audit_logs` DISABLE KEYS */;
INSERT INTO `security_audit_logs` VALUES (1,NULL,'officer@barangay.gov.ph','guest','LOGIN_FAILED','officer@barangay.gov.ph','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/158.0.0.0 Safari/537.36','Invalid password or unknown email. Remaining attempts before lockout: 4.','2026-12-13 17:41:11'),(2,2,'Ramon D. Aguilar','officer','LOGIN_SUCCESS','officer@barangay.gov.ph','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/158.0.0.0 Safari/537.36','Authenticated as Desk Officer (Duty Desk Officer).','2026-12-13 17:41:12'),(3,2,'Ramon D. Aguilar','officer','UNAUTHORIZED_ACTION','security/audit','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/158.0.0.0 Safari/537.36','Blocked access requiring role: admin','2026-12-13 17:41:12'),(4,2,'Ramon D. Aguilar','officer','LOGOUT','officer@barangay.gov.ph','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/158.0.0.0 Safari/537.36','Officer signed out cleanly.','2026-12-13 17:41:14'),(5,1,'Elena M. Cruz','admin','LOGIN_SUCCESS','secretary@barangay.gov.ph','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/158.0.0.0 Safari/537.36','Authenticated as Administrator (Barangay Secretary).','2026-12-13 17:41:15'),(6,1,'Elena M. Cruz','admin','RECORD_CREATED','BLT-2026-099','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/158.0.0.0 Safari/537.36','Logged Other — Boundary Fence Encroachment (High priority, AES-256 encrypted).','2026-12-13 17:41:21'),(7,1,'Elena M. Cruz','admin','RECORD_DELETED','BLT-2026-099','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/158.0.0.0 Safari/537.36','Permanently deleted blotter record via Administrator RBAC.','2026-12-13 17:41:24'),(8,NULL,'officer@barangay.gov.ph','guest','LOGIN_FAILED','officer@barangay.gov.ph','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/158.0.0.0 Safari/537.36','Invalid password or unknown email. Remaining attempts before lockout: 4.','2026-12-13 17:42:37'),(9,2,'Ramon D. Aguilar','officer','LOGIN_SUCCESS','officer@barangay.gov.ph','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/158.0.0.0 Safari/537.36','Authenticated as Desk Officer (Duty Desk Officer).','2026-12-13 17:42:38'),(10,2,'Ramon D. Aguilar','officer','UNAUTHORIZED_ACTION','security/audit','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/158.0.0.0 Safari/537.36','Blocked access requiring role: admin','2026-12-13 17:42:39'),(11,2,'Ramon D. Aguilar','officer','LOGOUT','officer@barangay.gov.ph','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/158.0.0.0 Safari/537.36','Officer signed out cleanly.','2026-12-13 17:42:40'),(12,1,'Elena M. Cruz','admin','LOGIN_SUCCESS','secretary@barangay.gov.ph','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/158.0.0.0 Safari/537.36','Authenticated as Administrator (Barangay Secretary).','2026-12-13 17:42:41'),(13,1,'Elena M. Cruz','admin','RECORD_CREATED','BLT-2026-099','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/158.0.0.0 Safari/537.36','Logged Other — Boundary Fence Encroachment (High priority, AES-256 encrypted).','2026-12-13 17:42:47'),(14,1,'Elena M. Cruz','admin','RECORD_DELETED','BLT-2026-099','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/158.0.0.0 Safari/537.36','Permanently deleted blotter record via Administrator RBAC.','2026-12-13 17:42:51'),(15,1,'Elena M. Cruz','admin','LOGIN_SUCCESS','secretary@barangay.gov.ph','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/158.0.0.0 Safari/537.36','Authenticated as Administrator (Barangay Secretary).','2026-12-13 17:44:53'),(16,1,'Elena M. Cruz','admin','LOGIN_SUCCESS','secretary@barangay.gov.ph','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/158.0.0.0 Safari/537.36','Authenticated as Administrator (Barangay Secretary).','2026-12-13 17:45:17'),(17,1,'Elena M. Cruz','admin','LOGIN_SUCCESS','secretary@barangay.gov.ph','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/158.0.0.0 Safari/537.36','Authenticated as Administrator (Barangay Secretary).','2026-12-13 17:54:09'),(18,1,'Elena M. Cruz','admin','LOGOUT','secretary@barangay.gov.ph','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/158.0.0.0 Safari/537.36','Officer signed out cleanly.','2026-12-13 17:54:09'),(19,2,'Ramon D. Aguilar','officer','LOGIN_SUCCESS','officer@barangay.gov.ph','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','Authenticated as Desk Officer (Duty Desk Officer).','2026-12-13 17:57:55'),(20,1,'Elena M. Cruz','admin','LOGIN_SUCCESS','secretary@barangay.gov.ph','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/158.0.0.0 Safari/537.36','Authenticated as Administrator (Barangay Secretary).','2026-12-13 18:02:19'),(21,1,'Elena M. Cruz','admin','LOGOUT','secretary@barangay.gov.ph','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/158.0.0.0 Safari/537.36','Officer signed out cleanly.','2026-12-13 18:02:20'),(22,NULL,'secretary@barangay.gov.ph','guest','LOGIN_FAILED','secretary@barangay.gov.ph','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/158.0.0.0 Safari/537.36','Invalid password or unknown email. Remaining attempts before lockout: 4.','2026-12-13 18:17:22'),(23,1,'Elena M. Cruz','admin','LOGIN_SUCCESS','secretary@barangay.gov.ph','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/158.0.0.0 Safari/537.36','Authenticated as Administrator (Barangay Secretary).','2026-12-13 18:17:23'),(24,1,'Elena M. Cruz','admin','RECORD_CREATED','BLT-2026-901','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/158.0.0.0 Safari/537.36','Logged Other — Illegal Dumping Near Drainage Canal (High priority, AES-256 encrypted).','2026-12-13 18:17:25'),(25,1,'Elena M. Cruz','admin','RECORD_UPDATED','BLT-2026-901','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/158.0.0.0 Safari/537.36','Updated blotter record (Status: Settled, Priority: High); HMAC seal re-signed.','2026-12-13 18:17:28'),(26,NULL,'secretary@barangay.gov.ph','guest','LOGIN_FAILED','secretary@barangay.gov.ph','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/158.0.0.0 Safari/537.36','Invalid password or unknown email. Remaining attempts before lockout: 4.','2026-12-13 18:18:30'),(27,1,'Elena M. Cruz','admin','LOGIN_SUCCESS','secretary@barangay.gov.ph','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/158.0.0.0 Safari/537.36','Authenticated as Administrator (Barangay Secretary).','2026-12-13 18:18:30'),(28,1,'Elena M. Cruz','admin','RECORD_CREATED','BLT-2026-901','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/158.0.0.0 Safari/537.36','Logged Other — Illegal Dumping Near Drainage Canal (High priority, AES-256 encrypted).','2026-12-13 18:18:33'),(29,1,'Elena M. Cruz','admin','RECORD_UPDATED','BLT-2026-901','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/158.0.0.0 Safari/537.36','Updated blotter record (Status: Settled, Priority: High); HMAC seal re-signed.','2026-12-13 18:18:36'),(30,1,'Elena M. Cruz','admin','RECORD_DELETED','BLT-2026-901','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/158.0.0.0 Safari/537.36','Permanently deleted blotter record via Administrator RBAC.','2026-12-13 18:18:37'),(31,NULL,'secretary@barangay.gov.ph','guest','LOGIN_FAILED','secretary@barangay.gov.ph','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/158.0.0.0 Safari/537.36','Invalid password or unknown email. Remaining attempts before lockout: 4.','2026-12-13 18:19:10'),(32,1,'Elena M. Cruz','admin','LOGIN_SUCCESS','secretary@barangay.gov.ph','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/158.0.0.0 Safari/537.36','Authenticated as Administrator (Barangay Secretary).','2026-12-13 18:19:10'),(33,1,'Elena M. Cruz','admin','RECORD_CREATED','BLT-2026-901','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/158.0.0.0 Safari/537.36','Logged Other — Illegal Dumping Near Drainage Canal (High priority, AES-256 encrypted).','2026-12-13 18:19:13'),(34,1,'Elena M. Cruz','admin','RECORD_UPDATED','BLT-2026-901','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/158.0.0.0 Safari/537.36','Updated blotter record (Status: Settled, Priority: High); HMAC seal re-signed.','2026-12-13 18:19:15'),(35,1,'Elena M. Cruz','admin','RECORD_DELETED','BLT-2026-901','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/158.0.0.0 Safari/537.36','Permanently deleted blotter record via Administrator RBAC.','2026-12-13 18:19:16'),(36,1,'Elena M. Cruz','admin','CSV_EXPORTED','6 records','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/158.0.0.0 Safari/537.36','Exported sanitized UTF-8 CSV report.','2026-12-13 18:19:18'),(37,1,'Elena M. Cruz','admin','LOGOUT','secretary@barangay.gov.ph','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/158.0.0.0 Safari/537.36','Officer signed out cleanly.','2026-12-13 18:19:23'),(38,2,'Ramon D. Aguilar','officer','LOGIN_SUCCESS','officer@barangay.gov.ph','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/158.0.0.0 Safari/537.36','Authenticated as Desk Officer (Duty Desk Officer).','2026-12-13 18:19:23'),(39,2,'Ramon D. Aguilar','officer','UNAUTHORIZED_ACTION','security/audit','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/158.0.0.0 Safari/537.36','Blocked access requiring role: admin','2026-12-13 18:19:24'),(40,2,'Ramon D. Aguilar','officer','UNAUTHORIZED_ACTION','incidents/1','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/158.0.0.0 Safari/537.36','Blocked access requiring role: admin','2026-12-13 18:19:24'),(41,2,'Ramon D. Aguilar','officer','LOGOUT','officer@barangay.gov.ph','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/158.0.0.0 Safari/537.36','Officer signed out cleanly.','2026-12-13 18:19:24'),(42,2,'Ramon D. Aguilar','officer','RECORD_UPDATED','BLT-2026-006','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','Updated blotter record (Status: Pending, Priority: High); HMAC seal re-signed.','2026-12-13 18:31:50'),(43,1,'Elena M. Cruz','admin','LOGIN_SUCCESS','secretary@barangay.gov.ph','143.44.157.172','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','Authenticated as Administrator (Barangay Secretary).','2026-12-13 18:32:47'),(44,1,'Elena M. Cruz','admin','LOGIN_SUCCESS','secretary@barangay.gov.ph','143.44.157.172','Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Mobile Safari/537.36','Authenticated as Administrator (Barangay Secretary).','2026-12-13 18:59:10'),(45,1,'Elena M. Cruz','admin','LOGOUT','secretary@barangay.gov.ph','143.44.157.172','Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Mobile Safari/537.36','Officer signed out cleanly.','2026-12-13 18:59:48'),(46,2,'Ramon D. Aguilar','officer','LOGIN_SUCCESS','officer@barangay.gov.ph','143.44.157.172','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','Authenticated as Desk Officer (Duty Desk Officer).','2026-12-13 19:01:30'),(47,2,'Ramon D. Aguilar','officer','LOGOUT','officer@barangay.gov.ph','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','Officer signed out cleanly.','2026-12-13 19:40:01'),(48,1,'Elena M. Cruz','admin','LOGIN_SUCCESS','secretary@barangay.gov.ph','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','Authenticated as Administrator (Barangay Secretary).','2026-12-13 19:41:54'),(49,1,'Elena M. Cruz','admin','LOGOUT','secretary@barangay.gov.ph','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','Officer signed out cleanly.','2026-12-13 19:41:57'),(50,2,'Ramon D. Aguilar','officer','LOGIN_SUCCESS','officer@barangay.gov.ph','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','Authenticated as Desk Officer (Duty Desk Officer).','2026-12-13 19:42:08'),(51,1,'Elena M. Cruz','admin','LOGIN_SUCCESS','secretary@barangay.gov.ph','27.110.253.130','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 Edg/158.0.0.0','Authenticated as Administrator (Barangay Secretary).','2026-12-13 19:43:41'),(52,2,'Ramon D. Aguilar','officer','BULK_UPDATED','BLT-2026-001, BLT-2026-004','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','Bulk updated 2 records to Pending.','2026-12-13 19:47:13');
/*!40000 ALTER TABLE `security_audit_logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sessions`
--

DROP TABLE IF EXISTS `sessions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `sessions` (
  `id` varchar(255) NOT NULL,
  `user_id` bigint(20) unsigned DEFAULT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` text DEFAULT NULL,
  `payload` longtext NOT NULL,
  `last_activity` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `sessions_user_id_index` (`user_id`),
  KEY `sessions_last_activity_index` (`last_activity`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sessions`
--

LOCK TABLES `sessions` WRITE;
/*!40000 ALTER TABLE `sessions` DISABLE KEYS */;
/*!40000 ALTER TABLE `sessions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `users` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `role` varchar(20) NOT NULL DEFAULT 'officer',
  `position_title` varchar(80) DEFAULT NULL,
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `remember_token` varchar(100) DEFAULT NULL,
  `last_login_at` timestamp NULL DEFAULT NULL,
  `last_login_ip` varchar(45) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `users_email_unique` (`email`),
  KEY `users_role_index` (`role`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'Elena M. Cruz','secretary@barangay.gov.ph','admin','Barangay Secretary',NULL,'$2y$12$l49rKSSMqdcoy539iL/vVu42HO92BOJ//6UUKhRZY3Kmh0SfXrKSy','RW3u4U8J2LlEaxOE5Qi8z4w4raA2JfWOeRclqTVPkrnTSCdycXgubJmsR28F','2026-12-13 19:43:41','27.110.253.130','2026-12-13 17:32:32','2026-12-13 19:43:41'),(2,'Ramon D. Aguilar','officer@barangay.gov.ph','officer','Duty Desk Officer',NULL,'$2y$12$Ijmt90GI95aSS4j/wBcOF.4aRufnEUEMbzipkLA3qkNzOC4mCctOe','3KbzF4RWon5jpDKqBbzVhBDASB6bP516ncDBJLPtDyqSM9CYChglCoNIU6RR','2026-12-13 19:42:08','127.0.0.1','2026-12-13 17:32:33','2026-12-13 19:42:08');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'barangay_blotter_db'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-14 11:48:12
