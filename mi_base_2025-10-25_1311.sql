-- MySQL dump 10.13  Distrib 8.0.43, for Linux (x86_64)
--
-- Host: localhost    Database: mi_base
-- ------------------------------------------------------
-- Server version	8.0.43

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

--
-- Table structure for table `alimentos`
--

DROP TABLE IF EXISTS `alimentos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `alimentos` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(150) NOT NULL,
  `marca` varchar(120) DEFAULT NULL,
  `codigoBarras` varchar(64) DEFAULT NULL,
  `categoriaId` int DEFAULT NULL,
  `porcionBase` decimal(10,3) NOT NULL DEFAULT '100.000',
  `unidadBase` enum('g','ml','unidad') NOT NULL DEFAULT 'g',
  `activo` tinyint(1) DEFAULT '1',
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  `deletedAt` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `nombre` (`nombre`),
  UNIQUE KEY `codigoBarras` (`codigoBarras`),
  KEY `categoriaId` (`categoriaId`),
  CONSTRAINT `alimentos_ibfk_1` FOREIGN KEY (`categoriaId`) REFERENCES `categorias_alimento` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `alimentos`
--

LOCK TABLES `alimentos` WRITE;
/*!40000 ALTER TABLE `alimentos` DISABLE KEYS */;
INSERT INTO `alimentos` VALUES (1,'Papas fritas','N/A','N/A',2,10.000,'unidad',1,'2025-10-25 18:06:17','2025-10-25 18:06:17',NULL);
/*!40000 ALTER TABLE `alimentos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `alimentos_nutrientes`
--

DROP TABLE IF EXISTS `alimentos_nutrientes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `alimentos_nutrientes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `alimentoId` int NOT NULL,
  `nutrienteId` int NOT NULL,
  `cantidadPor100` decimal(12,6) NOT NULL DEFAULT '0.000000',
  `fuente` varchar(120) DEFAULT NULL,
  `exactitud` enum('estimado','medido','etiqueta') NOT NULL DEFAULT 'etiqueta',
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  `deletedAt` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `alimentos_nutrientes_nutrienteId_alimentoId_unique` (`alimentoId`,`nutrienteId`),
  UNIQUE KEY `alimentos_nutrientes_alimento_id_nutriente_id` (`alimentoId`,`nutrienteId`),
  UNIQUE KEY `uniq_alim_nutr` (`alimentoId`,`nutrienteId`),
  KEY `nutrienteId` (`nutrienteId`),
  CONSTRAINT `alimentos_nutrientes_ibfk_1` FOREIGN KEY (`alimentoId`) REFERENCES `alimentos` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `alimentos_nutrientes_ibfk_2` FOREIGN KEY (`nutrienteId`) REFERENCES `nutrientes` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `alimentos_nutrientes`
--

LOCK TABLES `alimentos_nutrientes` WRITE;
/*!40000 ALTER TABLE `alimentos_nutrientes` DISABLE KEYS */;
/*!40000 ALTER TABLE `alimentos_nutrientes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `categorias_alimento`
--

DROP TABLE IF EXISTS `categorias_alimento`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `categorias_alimento` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(120) NOT NULL,
  `descripcion` varchar(255) DEFAULT NULL,
  `activo` tinyint(1) DEFAULT '1',
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  `deletedAt` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `nombre` (`nombre`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `categorias_alimento`
--

LOCK TABLES `categorias_alimento` WRITE;
/*!40000 ALTER TABLE `categorias_alimento` DISABLE KEYS */;
INSERT INTO `categorias_alimento` VALUES (1,'organico','categoria de productos organicos',1,'2025-10-25 11:30:21','2025-10-25 11:30:21',NULL),(2,'no organico','producto no organico',1,'2025-10-25 17:52:29','2025-10-25 17:52:29',NULL);
/*!40000 ALTER TABLE `categorias_alimento` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `mediciones_antropometricas`
--

DROP TABLE IF EXISTS `mediciones_antropometricas`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `mediciones_antropometricas` (
  `id` int NOT NULL AUTO_INCREMENT,
  `pacienteId` int NOT NULL,
  `fecha` datetime NOT NULL,
  `pesoKg` decimal(6,2) DEFAULT NULL,
  `alturaCm` decimal(6,2) DEFAULT NULL,
  `imc` decimal(6,2) DEFAULT NULL,
  `cinturaCm` decimal(6,2) DEFAULT NULL,
  `grasaPct` decimal(5,2) DEFAULT NULL,
  `notas` varchar(255) DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  `deletedAt` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `mediciones_antropometricas_paciente_id_fecha` (`pacienteId`,`fecha`),
  CONSTRAINT `mediciones_antropometricas_ibfk_1` FOREIGN KEY (`pacienteId`) REFERENCES `pacientes` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `mediciones_antropometricas`
--

LOCK TABLES `mediciones_antropometricas` WRITE;
/*!40000 ALTER TABLE `mediciones_antropometricas` DISABLE KEYS */;
/*!40000 ALTER TABLE `mediciones_antropometricas` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `menu_item_permissions`
--

DROP TABLE IF EXISTS `menu_item_permissions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `menu_item_permissions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `menuItemId` int NOT NULL,
  `permissionId` int NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `menu_item_permissions_menuItemId_permissionId_unique` (`menuItemId`,`permissionId`),
  KEY `permissionId` (`permissionId`),
  CONSTRAINT `menu_item_permissions_ibfk_63` FOREIGN KEY (`menuItemId`) REFERENCES `menu_items` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `menu_item_permissions_ibfk_64` FOREIGN KEY (`permissionId`) REFERENCES `permissions` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `menu_item_permissions`
--

LOCK TABLES `menu_item_permissions` WRITE;
/*!40000 ALTER TABLE `menu_item_permissions` DISABLE KEYS */;
/*!40000 ALTER TABLE `menu_item_permissions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `menu_item_roles`
--

DROP TABLE IF EXISTS `menu_item_roles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `menu_item_roles` (
  `id` int NOT NULL AUTO_INCREMENT,
  `menuItemId` int NOT NULL,
  `roleId` int NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `menu_item_roles_menuItemId_roleId_unique` (`menuItemId`,`roleId`),
  KEY `roleId` (`roleId`),
  CONSTRAINT `menu_item_roles_ibfk_63` FOREIGN KEY (`menuItemId`) REFERENCES `menu_items` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `menu_item_roles_ibfk_64` FOREIGN KEY (`roleId`) REFERENCES `roles` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `menu_item_roles`
--

LOCK TABLES `menu_item_roles` WRITE;
/*!40000 ALTER TABLE `menu_item_roles` DISABLE KEYS */;
/*!40000 ALTER TABLE `menu_item_roles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `menu_items`
--

DROP TABLE IF EXISTS `menu_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `menu_items` (
  `id` int NOT NULL AUTO_INCREMENT,
  `menuId` int NOT NULL,
  `parentId` int DEFAULT NULL,
  `label` varchar(100) NOT NULL,
  `path` varchar(200) DEFAULT NULL,
  `icon` varchar(50) DEFAULT NULL,
  `sort` int DEFAULT '0',
  `visible` tinyint(1) DEFAULT '1',
  PRIMARY KEY (`id`),
  KEY `menuId` (`menuId`),
  KEY `parentId` (`parentId`),
  CONSTRAINT `menu_items_ibfk_63` FOREIGN KEY (`menuId`) REFERENCES `menus` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `menu_items_ibfk_64` FOREIGN KEY (`parentId`) REFERENCES `menu_items` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `menu_items`
--

LOCK TABLES `menu_items` WRITE;
/*!40000 ALTER TABLE `menu_items` DISABLE KEYS */;
/*!40000 ALTER TABLE `menu_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `menus`
--

DROP TABLE IF EXISTS `menus`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `menus` (
  `id` int NOT NULL AUTO_INCREMENT,
  `code` varchar(50) NOT NULL,
  `name` varchar(100) NOT NULL,
  `description` varchar(200) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `code` (`code`),
  UNIQUE KEY `code_2` (`code`),
  UNIQUE KEY `code_3` (`code`),
  UNIQUE KEY `code_4` (`code`),
  UNIQUE KEY `code_5` (`code`),
  UNIQUE KEY `code_6` (`code`),
  UNIQUE KEY `code_7` (`code`),
  UNIQUE KEY `code_8` (`code`),
  UNIQUE KEY `code_9` (`code`),
  UNIQUE KEY `code_10` (`code`),
  UNIQUE KEY `code_11` (`code`),
  UNIQUE KEY `code_12` (`code`),
  UNIQUE KEY `code_13` (`code`),
  UNIQUE KEY `code_14` (`code`),
  UNIQUE KEY `code_15` (`code`),
  UNIQUE KEY `code_16` (`code`),
  UNIQUE KEY `code_17` (`code`),
  UNIQUE KEY `code_18` (`code`),
  UNIQUE KEY `code_19` (`code`),
  UNIQUE KEY `code_20` (`code`),
  UNIQUE KEY `code_21` (`code`),
  UNIQUE KEY `code_22` (`code`),
  UNIQUE KEY `code_23` (`code`),
  UNIQUE KEY `code_24` (`code`),
  UNIQUE KEY `code_25` (`code`),
  UNIQUE KEY `code_26` (`code`),
  UNIQUE KEY `code_27` (`code`),
  UNIQUE KEY `code_28` (`code`),
  UNIQUE KEY `code_29` (`code`),
  UNIQUE KEY `code_30` (`code`),
  UNIQUE KEY `code_31` (`code`),
  UNIQUE KEY `code_32` (`code`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `menus`
--

LOCK TABLES `menus` WRITE;
/*!40000 ALTER TABLE `menus` DISABLE KEYS */;
INSERT INTO `menus` VALUES (1,'menu_principal','Principal','descripcion');
/*!40000 ALTER TABLE `menus` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `nutrientes`
--

DROP TABLE IF EXISTS `nutrientes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `nutrientes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(120) NOT NULL,
  `tipo` enum('macro','micro','energia','otro') NOT NULL DEFAULT 'otro',
  `unidad` varchar(16) NOT NULL DEFAULT 'g',
  `descripcion` varchar(255) DEFAULT NULL,
  `activo` tinyint(1) DEFAULT '1',
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  `deletedAt` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `nombre` (`nombre`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `nutrientes`
--

LOCK TABLES `nutrientes` WRITE;
/*!40000 ALTER TABLE `nutrientes` DISABLE KEYS */;
INSERT INTO `nutrientes` VALUES (1,'cualquiera','energia','10','descripcion',1,'2025-10-25 18:37:39','2025-10-25 18:37:59',NULL),(2,'otro nutriente','micro','1','descripcion',1,'2025-10-25 18:38:26','2025-10-25 18:38:26',NULL);
/*!40000 ALTER TABLE `nutrientes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pacientes`
--

DROP TABLE IF EXISTS `pacientes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `pacientes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `usuarioId` int DEFAULT NULL,
  `nombres` varchar(120) NOT NULL,
  `apellidos` varchar(120) DEFAULT NULL,
  `sexo` enum('NA','M','F') NOT NULL DEFAULT 'NA',
  `fechaNacimiento` date DEFAULT NULL,
  `alturaCm` decimal(6,2) DEFAULT NULL,
  `pesoKg` decimal(6,2) DEFAULT NULL,
  `activo` tinyint(1) DEFAULT '1',
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  `deletedAt` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `pacientes_usuario_id` (`usuarioId`),
  KEY `pacientes_sexo` (`sexo`),
  CONSTRAINT `pacientes_ibfk_1` FOREIGN KEY (`usuarioId`) REFERENCES `usuarios` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pacientes`
--

LOCK TABLES `pacientes` WRITE;
/*!40000 ALTER TABLE `pacientes` DISABLE KEYS */;
INSERT INTO `pacientes` VALUES (1,1,'Luis Ernesto','Ardon','M','2001-11-24',180.00,80.00,1,'2025-10-25 18:22:23','2025-10-25 18:22:23',NULL),(2,5,'Juan','Alvarado','M','2025-11-01',150.00,60.00,1,'2025-10-25 18:52:11','2025-10-25 18:52:11',NULL);
/*!40000 ALTER TABLE `pacientes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `perfiles_nutricionales`
--

DROP TABLE IF EXISTS `perfiles_nutricionales`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `perfiles_nutricionales` (
  `id` int NOT NULL AUTO_INCREMENT,
  `pacienteId` int NOT NULL,
  `objetivo` enum('mantenimiento','perdida_peso','ganancia_musculo','salud_metabolica') NOT NULL DEFAULT 'mantenimiento',
  `actividad` enum('sedentario','ligero','moderado','alto','atleta') NOT NULL DEFAULT 'sedentario',
  `kcalObjetivo` int DEFAULT NULL,
  `protG` decimal(8,2) DEFAULT NULL,
  `grasaG` decimal(8,2) DEFAULT NULL,
  `carbG` decimal(8,2) DEFAULT NULL,
  `alergiasJson` json DEFAULT NULL,
  `restriccionesJson` json DEFAULT NULL,
  `activo` tinyint(1) DEFAULT '1',
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  `deletedAt` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `perfiles_nutricionales_paciente_id` (`pacienteId`),
  CONSTRAINT `perfiles_nutricionales_ibfk_1` FOREIGN KEY (`pacienteId`) REFERENCES `pacientes` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `perfiles_nutricionales`
--

LOCK TABLES `perfiles_nutricionales` WRITE;
/*!40000 ALTER TABLE `perfiles_nutricionales` DISABLE KEYS */;
INSERT INTO `perfiles_nutricionales` VALUES (1,1,'mantenimiento','sedentario',100,100.00,100.00,100.00,NULL,NULL,1,'2025-10-25 18:49:39','2025-10-25 18:49:39',NULL);
/*!40000 ALTER TABLE `perfiles_nutricionales` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `permissions`
--

DROP TABLE IF EXISTS `permissions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `permissions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `resource` varchar(80) NOT NULL,
  `action` enum('list','read','create','update','delete') NOT NULL,
  `description` varchar(200) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=129 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `permissions`
--

LOCK TABLES `permissions` WRITE;
/*!40000 ALTER TABLE `permissions` DISABLE KEYS */;
INSERT INTO `permissions` VALUES (1,'registro','list','Registro - list'),(2,'alimento','list','Alimento - list'),(3,'Usuario','list','Usuario - list'),(4,'registro','read','Registro - read'),(5,'alimento','read','Alimento - read'),(6,'Usuario','read','Usuario - read'),(7,'registro','create','Registro - create'),(8,'alimento','create','Alimento - create'),(9,'Usuario','create','Usuario - create'),(10,'registro','update','Registro - update'),(11,'alimento','update','Alimento - update'),(12,'Usuario','update','Usuario - update'),(13,'registro','delete','Registro - delete'),(14,'alimento','delete','Alimento - delete'),(15,'Usuario','delete','Usuario - delete'),(16,'Menu','delete','Permiso delete sobre Menu'),(17,'Menu','update','Permiso update sobre Menu'),(18,'Menu','create','Permiso create sobre Menu'),(19,'Menu','read','Permiso read sobre Menu'),(20,'Menu','list','Permiso list sobre Menu'),(21,'MenuItem','delete','Permiso delete sobre MenuItem'),(22,'MenuItem','update','Permiso update sobre MenuItem'),(23,'MenuItem','create','Permiso create sobre MenuItem'),(24,'MenuItem','read','Permiso read sobre MenuItem'),(25,'MenuItem','list','Permiso list sobre MenuItem'),(26,'MenuItemPermission','delete','Permiso delete sobre MenuItemPermission'),(27,'MenuItemPermission','update','Permiso update sobre MenuItemPermission'),(28,'MenuItemPermission','create','Permiso create sobre MenuItemPermission'),(29,'MenuItemPermission','read','Permiso read sobre MenuItemPermission'),(30,'MenuItemPermission','list','Permiso list sobre MenuItemPermission'),(31,'MenuItemRole','delete','Permiso delete sobre MenuItemRole'),(32,'MenuItemRole','update','Permiso update sobre MenuItemRole'),(33,'MenuItemRole','create','Permiso create sobre MenuItemRole'),(34,'MenuItemRole','read','Permiso read sobre MenuItemRole'),(35,'MenuItemRole','list','Permiso list sobre MenuItemRole'),(36,'Permission','delete','Permiso delete sobre Permission'),(37,'Permission','update','Permiso update sobre Permission'),(38,'Permission','create','Permiso create sobre Permission'),(39,'Permission','read','Permiso read sobre Permission'),(40,'Permission','list','Permiso list sobre Permission'),(41,'Role','delete','Permiso delete sobre Role'),(42,'Role','update','Permiso update sobre Role'),(43,'Role','create','Permiso create sobre Role'),(44,'Role','read','Permiso read sobre Role'),(45,'Role','list','Permiso list sobre Role'),(46,'RolePermission','delete','Permiso delete sobre RolePermission'),(47,'RolePermission','update','Permiso update sobre RolePermission'),(48,'RolePermission','create','Permiso create sobre RolePermission'),(49,'RolePermission','read','Permiso read sobre RolePermission'),(50,'RolePermission','list','Permiso list sobre RolePermission'),(51,'UserRole','delete','Permiso delete sobre UserRole'),(52,'UserRole','update','Permiso update sobre UserRole'),(53,'UserRole','create','Permiso create sobre UserRole'),(54,'UserRole','read','Permiso read sobre UserRole'),(55,'UserRole','list','Permiso list sobre UserRole'),(79,'Usuario','list','Listar Usuario'),(80,'Usuario','read','Leer Usuario'),(81,'Usuario','create','Crear Usuario'),(82,'Usuario','update','Actualizar Usuario'),(83,'Usuario','delete','Eliminar Usuario'),(84,'alimentonutriente','list','alimentonutriente: list'),(85,'alimentonutriente','read','alimentonutriente: read'),(86,'alimentonutriente','create','alimentonutriente: create'),(87,'alimentonutriente','update','alimentonutriente: update'),(88,'alimentonutriente','delete','alimentonutriente: delete'),(89,'categoriaalimento','list','categoriaalimento: list'),(90,'categoriaalimento','read','categoriaalimento: read'),(91,'categoriaalimento','create','categoriaalimento: create'),(92,'categoriaalimento','update','categoriaalimento: update'),(93,'categoriaalimento','delete','categoriaalimento: delete'),(94,'medicionantropometrica','list','medicionantropometrica: list'),(95,'medicionantropometrica','read','medicionantropometrica: read'),(96,'medicionantropometrica','create','medicionantropometrica: create'),(97,'medicionantropometrica','update','medicionantropometrica: update'),(98,'medicionantropometrica','delete','medicionantropometrica: delete'),(99,'nutriente','list','nutriente: list'),(100,'nutriente','read','nutriente: read'),(101,'nutriente','create','nutriente: create'),(102,'nutriente','update','nutriente: update'),(103,'nutriente','delete','nutriente: delete'),(104,'paciente','list','paciente: list'),(105,'paciente','read','paciente: read'),(106,'paciente','create','paciente: create'),(107,'paciente','update','paciente: update'),(108,'paciente','delete','paciente: delete'),(109,'perfilnutricional','list','perfilnutricional: list'),(110,'perfilnutricional','read','perfilnutricional: read'),(111,'perfilnutricional','create','perfilnutricional: create'),(112,'perfilnutricional','update','perfilnutricional: update'),(113,'perfilnutricional','delete','perfilnutricional: delete'),(114,'porcionalimento','list','porcionalimento: list'),(115,'porcionalimento','read','porcionalimento: read'),(116,'porcionalimento','create','porcionalimento: create'),(117,'porcionalimento','update','porcionalimento: update'),(118,'porcionalimento','delete','porcionalimento: delete'),(119,'recomendacionnutriente','list','recomendacionnutriente: list'),(120,'recomendacionnutriente','read','recomendacionnutriente: read'),(121,'recomendacionnutriente','create','recomendacionnutriente: create'),(122,'recomendacionnutriente','update','recomendacionnutriente: update'),(123,'recomendacionnutriente','delete','recomendacionnutriente: delete'),(124,'registroingesta','list','registroingesta: list'),(125,'registroingesta','read','registroingesta: read'),(126,'registroingesta','create','registroingesta: create'),(127,'registroingesta','update','registroingesta: update'),(128,'registroingesta','delete','registroingesta: delete');
/*!40000 ALTER TABLE `permissions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `porciones_alimento`
--

DROP TABLE IF EXISTS `porciones_alimento`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `porciones_alimento` (
  `id` int NOT NULL AUTO_INCREMENT,
  `alimentoId` int NOT NULL,
  `etiqueta` varchar(120) NOT NULL,
  `gramos` decimal(10,3) DEFAULT NULL,
  `mililitros` decimal(10,3) DEFAULT NULL,
  `factor` decimal(10,4) DEFAULT NULL,
  `activo` tinyint(1) DEFAULT '1',
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  `deletedAt` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `porciones_alimento_alimento_id` (`alimentoId`),
  CONSTRAINT `porciones_alimento_ibfk_1` FOREIGN KEY (`alimentoId`) REFERENCES `alimentos` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `porciones_alimento`
--

LOCK TABLES `porciones_alimento` WRITE;
/*!40000 ALTER TABLE `porciones_alimento` DISABLE KEYS */;
/*!40000 ALTER TABLE `porciones_alimento` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `recomendaciones_nutriente`
--

DROP TABLE IF EXISTS `recomendaciones_nutriente`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `recomendaciones_nutriente` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nutrienteId` int NOT NULL,
  `edadMinMeses` int NOT NULL,
  `edadMaxMeses` int NOT NULL,
  `sexo` enum('NA','M','F') NOT NULL DEFAULT 'NA',
  `etapa` enum('no_aplica','embarazo','lactancia') NOT NULL DEFAULT 'no_aplica',
  `valor` decimal(12,6) NOT NULL,
  `unidad` varchar(16) NOT NULL DEFAULT 'g',
  `fuente` varchar(120) DEFAULT NULL,
  `activo` tinyint(1) DEFAULT '1',
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  `deletedAt` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_rdi_nut_edad_sexo_etapa` (`nutrienteId`,`edadMinMeses`,`edadMaxMeses`,`sexo`,`etapa`),
  KEY `recomendaciones_nutriente_nutriente_id` (`nutrienteId`),
  CONSTRAINT `recomendaciones_nutriente_ibfk_1` FOREIGN KEY (`nutrienteId`) REFERENCES `nutrientes` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `recomendaciones_nutriente`
--

LOCK TABLES `recomendaciones_nutriente` WRITE;
/*!40000 ALTER TABLE `recomendaciones_nutriente` DISABLE KEYS */;
/*!40000 ALTER TABLE `recomendaciones_nutriente` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `registros_ingesta`
--

DROP TABLE IF EXISTS `registros_ingesta`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `registros_ingesta` (
  `id` int NOT NULL AUTO_INCREMENT,
  `pacienteId` int NOT NULL,
  `fechaHora` datetime NOT NULL,
  `alimentoId` int DEFAULT NULL,
  `descripcion` varchar(255) DEFAULT NULL,
  `porcionId` int DEFAULT NULL,
  `cantidad` decimal(10,3) NOT NULL DEFAULT '1.000',
  `gramos` decimal(12,3) DEFAULT NULL,
  `mililitros` decimal(12,3) DEFAULT NULL,
  `energiaKcal` decimal(12,3) DEFAULT NULL,
  `proteinaG` decimal(12,3) DEFAULT NULL,
  `grasaG` decimal(12,3) DEFAULT NULL,
  `carbohidratoG` decimal(12,3) DEFAULT NULL,
  `fibraG` decimal(12,3) DEFAULT NULL,
  `azucarG` decimal(12,3) DEFAULT NULL,
  `sodioMg` decimal(12,3) DEFAULT NULL,
  `origen` enum('manual','app','import','api') NOT NULL DEFAULT 'manual',
  `notas` varchar(255) DEFAULT NULL,
  `activo` tinyint(1) DEFAULT '1',
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  `deletedAt` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_ing_pac_fh` (`pacienteId`,`fechaHora`),
  KEY `idx_ing_alim` (`alimentoId`),
  KEY `idx_ing_porc` (`porcionId`),
  CONSTRAINT `registros_ingesta_ibfk_1` FOREIGN KEY (`pacienteId`) REFERENCES `pacientes` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `registros_ingesta_ibfk_2` FOREIGN KEY (`alimentoId`) REFERENCES `alimentos` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `registros_ingesta_ibfk_3` FOREIGN KEY (`porcionId`) REFERENCES `porciones_alimento` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `registros_ingesta`
--

LOCK TABLES `registros_ingesta` WRITE;
/*!40000 ALTER TABLE `registros_ingesta` DISABLE KEYS */;
/*!40000 ALTER TABLE `registros_ingesta` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `role_permissions`
--

DROP TABLE IF EXISTS `role_permissions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `role_permissions` (
  `roleId` int NOT NULL,
  `permissionId` int NOT NULL,
  PRIMARY KEY (`roleId`,`permissionId`),
  UNIQUE KEY `role_permissions_roleId_permissionId_unique` (`roleId`,`permissionId`),
  KEY `permissionId` (`permissionId`),
  CONSTRAINT `role_permissions_ibfk_1` FOREIGN KEY (`roleId`) REFERENCES `roles` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `role_permissions_ibfk_2` FOREIGN KEY (`permissionId`) REFERENCES `permissions` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `role_permissions`
--

LOCK TABLES `role_permissions` WRITE;
/*!40000 ALTER TABLE `role_permissions` DISABLE KEYS */;
INSERT INTO `role_permissions` VALUES (1,1),(2,1),(3,1),(1,2),(2,2),(3,2),(1,3),(2,3),(1,4),(2,4),(3,4),(1,5),(2,5),(3,5),(1,6),(2,6),(1,7),(2,7),(3,7),(1,8),(2,8),(1,9),(1,10),(2,10),(1,11),(2,11),(1,12),(1,13),(2,13),(1,14),(2,14),(1,15),(1,16),(1,17),(1,18),(1,19),(1,20),(1,21),(1,22),(1,23),(1,24),(1,25),(1,26),(1,27),(1,28),(1,29),(1,30),(1,31),(1,32),(1,33),(1,34),(1,35),(1,36),(1,37),(1,38),(1,39),(1,40),(1,41),(1,42),(1,43),(1,44),(1,45),(1,46),(1,47),(1,48),(1,49),(1,50),(1,51),(1,52),(1,53),(1,54),(1,55),(1,79),(1,80),(1,81),(1,82),(1,83),(1,84),(1,85),(1,86),(1,87),(1,88),(1,89),(1,90),(1,91),(1,92),(1,93),(1,94),(1,95),(1,96),(1,97),(1,98),(1,99),(1,100),(1,101),(1,102),(1,103),(1,104),(1,105),(1,106),(1,107),(1,108),(1,109),(1,110),(1,111),(1,112),(1,113),(1,114),(1,115),(1,116),(1,117),(1,118),(1,119),(1,120),(1,121),(1,122),(1,123),(1,124),(1,125),(1,126),(1,127),(1,128);
/*!40000 ALTER TABLE `role_permissions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `roles`
--

DROP TABLE IF EXISTS `roles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `roles` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(60) NOT NULL,
  `description` varchar(200) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`),
  UNIQUE KEY `name_2` (`name`),
  UNIQUE KEY `name_3` (`name`),
  UNIQUE KEY `name_4` (`name`),
  UNIQUE KEY `name_5` (`name`),
  UNIQUE KEY `name_6` (`name`),
  UNIQUE KEY `name_7` (`name`),
  UNIQUE KEY `name_8` (`name`),
  UNIQUE KEY `name_9` (`name`),
  UNIQUE KEY `name_10` (`name`),
  UNIQUE KEY `name_11` (`name`),
  UNIQUE KEY `name_12` (`name`),
  UNIQUE KEY `name_13` (`name`),
  UNIQUE KEY `name_14` (`name`),
  UNIQUE KEY `name_15` (`name`),
  UNIQUE KEY `name_16` (`name`),
  UNIQUE KEY `name_17` (`name`),
  UNIQUE KEY `name_18` (`name`),
  UNIQUE KEY `name_19` (`name`),
  UNIQUE KEY `name_20` (`name`),
  UNIQUE KEY `name_21` (`name`),
  UNIQUE KEY `name_22` (`name`),
  UNIQUE KEY `name_23` (`name`),
  UNIQUE KEY `name_24` (`name`),
  UNIQUE KEY `name_25` (`name`),
  UNIQUE KEY `name_26` (`name`),
  UNIQUE KEY `name_27` (`name`),
  UNIQUE KEY `name_28` (`name`),
  UNIQUE KEY `name_29` (`name`),
  UNIQUE KEY `name_30` (`name`),
  UNIQUE KEY `name_31` (`name`),
  UNIQUE KEY `name_32` (`name`),
  UNIQUE KEY `name_33` (`name`),
  UNIQUE KEY `name_34` (`name`),
  UNIQUE KEY `name_35` (`name`),
  UNIQUE KEY `name_36` (`name`),
  UNIQUE KEY `name_37` (`name`),
  UNIQUE KEY `name_38` (`name`),
  UNIQUE KEY `name_39` (`name`),
  UNIQUE KEY `name_40` (`name`),
  UNIQUE KEY `name_41` (`name`),
  UNIQUE KEY `name_42` (`name`),
  UNIQUE KEY `name_43` (`name`),
  UNIQUE KEY `name_44` (`name`),
  UNIQUE KEY `name_45` (`name`),
  UNIQUE KEY `name_46` (`name`),
  UNIQUE KEY `name_47` (`name`),
  UNIQUE KEY `name_48` (`name`),
  UNIQUE KEY `name_49` (`name`),
  UNIQUE KEY `name_50` (`name`),
  UNIQUE KEY `name_51` (`name`),
  UNIQUE KEY `name_52` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `roles`
--

LOCK TABLES `roles` WRITE;
/*!40000 ALTER TABLE `roles` DISABLE KEYS */;
INSERT INTO `roles` VALUES (1,'admin','Acceso total'),(2,'manager','Gestin funcional'),(3,'user','Usuario estndar'),(4,'usuario_min','usuario minimo');
/*!40000 ALTER TABLE `roles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_roles`
--

DROP TABLE IF EXISTS `user_roles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_roles` (
  `id` int NOT NULL AUTO_INCREMENT,
  `userId` int NOT NULL,
  `roleId` int NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_roles_userId_roleId_unique` (`userId`,`roleId`),
  UNIQUE KEY `user_roles_user_id_role_id` (`userId`,`roleId`),
  KEY `roleId` (`roleId`),
  CONSTRAINT `user_roles_ibfk_61` FOREIGN KEY (`userId`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `user_roles_ibfk_62` FOREIGN KEY (`roleId`) REFERENCES `roles` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_roles`
--

LOCK TABLES `user_roles` WRITE;
/*!40000 ALTER TABLE `user_roles` DISABLE KEYS */;
INSERT INTO `user_roles` VALUES (1,1,1),(2,2,3),(3,4,3),(4,5,3);
/*!40000 ALTER TABLE `user_roles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `usuarios`
--

DROP TABLE IF EXISTS `usuarios`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `usuarios` (
  `id` int NOT NULL AUTO_INCREMENT,
  `username` varchar(60) NOT NULL,
  `email` varchar(120) NOT NULL,
  `nombre` varchar(120) NOT NULL,
  `passwordHash` varchar(255) NOT NULL,
  `activo` tinyint(1) DEFAULT '1',
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  `deletedAt` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`),
  UNIQUE KEY `email` (`email`),
  UNIQUE KEY `username_2` (`username`),
  UNIQUE KEY `email_2` (`email`),
  UNIQUE KEY `username_3` (`username`),
  UNIQUE KEY `email_3` (`email`),
  UNIQUE KEY `username_4` (`username`),
  UNIQUE KEY `email_4` (`email`),
  UNIQUE KEY `username_5` (`username`),
  UNIQUE KEY `email_5` (`email`),
  UNIQUE KEY `username_6` (`username`),
  UNIQUE KEY `email_6` (`email`),
  UNIQUE KEY `username_7` (`username`),
  UNIQUE KEY `email_7` (`email`),
  UNIQUE KEY `username_8` (`username`),
  UNIQUE KEY `email_8` (`email`),
  UNIQUE KEY `username_9` (`username`),
  UNIQUE KEY `email_9` (`email`),
  UNIQUE KEY `username_10` (`username`),
  UNIQUE KEY `email_10` (`email`),
  UNIQUE KEY `username_11` (`username`),
  UNIQUE KEY `email_11` (`email`),
  UNIQUE KEY `username_12` (`username`),
  UNIQUE KEY `email_12` (`email`),
  UNIQUE KEY `username_13` (`username`),
  UNIQUE KEY `email_13` (`email`),
  UNIQUE KEY `username_14` (`username`),
  UNIQUE KEY `email_14` (`email`),
  UNIQUE KEY `username_15` (`username`),
  UNIQUE KEY `email_15` (`email`),
  UNIQUE KEY `username_16` (`username`),
  UNIQUE KEY `email_16` (`email`),
  UNIQUE KEY `username_17` (`username`),
  UNIQUE KEY `email_17` (`email`),
  UNIQUE KEY `username_18` (`username`),
  UNIQUE KEY `email_18` (`email`),
  UNIQUE KEY `username_19` (`username`),
  UNIQUE KEY `email_19` (`email`),
  UNIQUE KEY `username_20` (`username`),
  UNIQUE KEY `email_20` (`email`),
  UNIQUE KEY `username_21` (`username`),
  UNIQUE KEY `email_21` (`email`),
  UNIQUE KEY `username_22` (`username`),
  UNIQUE KEY `email_22` (`email`),
  UNIQUE KEY `username_23` (`username`),
  UNIQUE KEY `email_23` (`email`),
  UNIQUE KEY `username_24` (`username`),
  UNIQUE KEY `email_24` (`email`),
  UNIQUE KEY `username_25` (`username`),
  UNIQUE KEY `email_25` (`email`),
  UNIQUE KEY `username_26` (`username`),
  UNIQUE KEY `email_26` (`email`),
  UNIQUE KEY `username_27` (`username`),
  UNIQUE KEY `email_27` (`email`),
  UNIQUE KEY `username_28` (`username`),
  UNIQUE KEY `email_28` (`email`),
  UNIQUE KEY `username_29` (`username`),
  UNIQUE KEY `email_29` (`email`),
  UNIQUE KEY `username_30` (`username`),
  UNIQUE KEY `email_30` (`email`),
  UNIQUE KEY `username_31` (`username`),
  UNIQUE KEY `email_31` (`email`),
  UNIQUE KEY `username_32` (`username`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `usuarios`
--

LOCK TABLES `usuarios` WRITE;
/*!40000 ALTER TABLE `usuarios` DISABLE KEYS */;
INSERT INTO `usuarios` VALUES (1,'luisardon','netoardon9@gmail.com','Luis Ardon','$2b$10$DwxriKTXezk9OwNx5ZU.LuR3C84W3S9GGT7fbQ9KcN5X1.4HBSBja',1,'2025-10-11 09:00:54','2025-10-11 09:00:54',NULL),(2,'usuario2','correo2@gmail.com','Usuario','hash',1,'2025-10-11 20:49:03','2025-10-25 01:37:34','2025-10-25 01:37:34'),(3,'usuario123','usuario123@correo.com','Usuario prueba','Noviembre$24',1,'2025-10-25 03:57:20','2025-10-25 03:57:20',NULL),(4,'luise.ardon','correo@correo.com','Luis Ardon','$2b$10$9.OUC4pxdpi3riAwxDY.lOx0P0U3V4voJoFQHvJCq7N1BDOvvC302',1,'2025-10-25 04:23:03','2025-10-25 04:23:03',NULL),(5,'paciente3','paciente@correo.com','paciente 3','$2b$10$XkvvtiMb.NGQ8wbElEkhMeG6n3ayqkL7ddW1z/auAgNoOtTasj5vq',1,'2025-10-25 18:50:55','2025-10-25 18:50:55',NULL);
/*!40000 ALTER TABLE `usuarios` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'mi_base'
--

--
-- Dumping routines for database 'mi_base'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2025-10-25 13:11:18
