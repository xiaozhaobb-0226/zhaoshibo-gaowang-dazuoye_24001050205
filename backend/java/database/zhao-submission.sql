-- 姓名：赵士渤；学号：24001050205；时间：2026-12-16
-- Fresh empty database only. Includes real executed, explicitly labelled acceptance workflows, not audience transactions.
-- All exported accounts are DISABLED and contain no usable password hash. Configure your own administrator before first start.
-- Includes actual Flyway V1-V4 history; do not apply on an existing project database.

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
CREATE TABLE `flyway_schema_history` (
  `installed_rank` int NOT NULL,
  `version` varchar(50) DEFAULT NULL,
  `description` varchar(200) NOT NULL,
  `type` varchar(20) NOT NULL,
  `script` varchar(1000) NOT NULL,
  `checksum` int DEFAULT NULL,
  `installed_by` varchar(100) NOT NULL,
  `installed_on` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `execution_time` int NOT NULL,
  `success` tinyint(1) NOT NULL,
  PRIMARY KEY (`installed_rank`),
  KEY `flyway_schema_history_s_idx` (`success`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `flyway_schema_history` WRITE;
/*!40000 ALTER TABLE `flyway_schema_history` DISABLE KEYS */;
INSERT INTO `flyway_schema_history` VALUES (1,'1','zhao business','SQL','V1__zhao_business.sql',1290317698,'root','2026-12-16 07:43:00',210,1);
INSERT INTO `flyway_schema_history` VALUES (2,'2','zhao source schedule','SQL','V2__zhao_source_schedule.sql',-1154619751,'root','2026-12-16 07:43:00',42,1);
INSERT INTO `flyway_schema_history` VALUES (3,'3','zhao media examples','SQL','V3__zhao_media_examples.sql',1649230119,'root','2026-12-16 07:43:00',42,1);
INSERT INTO `flyway_schema_history` VALUES (4,'4','zhao price availability','SQL','V4__zhao_price_availability.sql',-650231865,'root','2026-12-16 07:43:00',38,1);
/*!40000 ALTER TABLE `flyway_schema_history` ENABLE KEYS */;
UNLOCK TABLES;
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

LOCK TABLES `zhao_banners` WRITE;
/*!40000 ALTER TABLE `zhao_banners` DISABLE KEYS */;
INSERT INTO `zhao_banners` VALUES ('zhao-course-banner','接口验收轮播（非商业宣传）','zhao-dvids-668714.jpg','zhao-course-event',9990,0);
INSERT INTO `zhao_banners` VALUES ('zhao-damai-banner-1097842849588','2026-2027中国排球超级联赛·北京赛区主场年票','zhao-damai-1097842849588-fbbd0dcd4b94.webp','zhao-damai-1097842849588',3,1);
INSERT INTO `zhao_banners` VALUES ('zhao-damai-banner-1100909577695','【明星场】开心麻花爆笑奇谈大戏《开心聊斋·三生PLUS》','zhao-damai-1100909577695-906d521761f6.webp','zhao-damai-1100909577695',2,1);
INSERT INTO `zhao_banners` VALUES ('zhao-damai-banner-1101221159714','李大奔BENZO 2026「RUNWAY TO SHOW·即刻登场」个人巡回演唱会-北京站','zhao-damai-1101221159714-ce63fd06392e.webp','zhao-damai-1101221159714',1,1);
/*!40000 ALTER TABLE `zhao_banners` ENABLE KEYS */;
UNLOCK TABLES;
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

LOCK TABLES `zhao_categories` WRITE;
/*!40000 ALTER TABLE `zhao_categories` DISABLE KEYS */;
INSERT INTO `zhao_categories` VALUES ('comedy','喜剧脱口秀',9);
INSERT INTO `zhao_categories` VALUES ('concert','演唱会',1);
INSERT INTO `zhao_categories` VALUES ('crosstalk','相声曲艺',10);
INSERT INTO `zhao_categories` VALUES ('dance','舞蹈舞剧',8);
INSERT INTO `zhao_categories` VALUES ('family','儿童亲子',20);
INSERT INTO `zhao_categories` VALUES ('festival','音乐节',6);
INSERT INTO `zhao_categories` VALUES ('live','Livehouse',7);
INSERT INTO `zhao_categories` VALUES ('movie','电影',3);
INSERT INTO `zhao_categories` VALUES ('music','音乐会',11);
INSERT INTO `zhao_categories` VALUES ('park','景点乐园',4);
INSERT INTO `zhao_categories` VALUES ('sport','体育电竞',5);
INSERT INTO `zhao_categories` VALUES ('theater','话剧音乐剧',2);
INSERT INTO `zhao_categories` VALUES ('zhao-course-api','功能验收专用分类（已编辑）',9990);
/*!40000 ALTER TABLE `zhao_categories` ENABLE KEYS */;
UNLOCK TABLES;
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

LOCK TABLES `zhao_events` WRITE;
/*!40000 ALTER TABLE `zhao_events` DISABLE KEYS */;
INSERT INTO `zhao_events` VALUES ('zhao-archive-concert-anpu-tide-zhuji','concert',NULL,'event','安溥·潮水箴言·诸暨','演唱会','zhao-poster-concert-anpu-tide-zhuji.jpg',0.00,0,'诸暨','',NULL,'档期待核实，以官方公告为准','本地海报资料：安溥·潮水箴言·诸暨\n\n这张图片由项目所有者提供，原文件保留在assests/images中。此条目恢复素材浏览、分类搜索、详情和想看收藏，不将海报标题当作实时官方票务。\n\n票价、实际档期和场馆未完成独立核验；数据库中的价格0仅为数值占位，页面显示“票价待核实”，不表示免费。电影海报同样不代表已经上映或正在预售。\n\n本系统不开放此资料的预约、支付或出票。后续可由管理员补充可核验的官方来源、价格和档期。','海报资料',0,0,'https://gitee.com/xiaozhaobb/zhaoshibo0205-gaowang/blob/main/assests/images/zhao-poster-index.md','','用户原有本地海报及资源索引，标题仅用于素材识别；未独立核验实际档期、票价或票务授权。未迁移旧教学价格、库存或订单。','2026-12-15 22:02:02.134');
INSERT INTO `zhao_events` VALUES ('zhao-archive-concert-kuanian-di25xiaoshi','concert',NULL,'event','跨年演唱会·第25小时','演唱会','zhao-poster-concert-kuanian-di25xiaoshi.jpg',0.00,0,'','',NULL,'档期待核实，以官方公告为准','本地海报资料：跨年演唱会·第25小时\n\n这张图片由项目所有者提供，原文件保留在assests/images中。此条目恢复素材浏览、分类搜索、详情和想看收藏，不将海报标题当作实时官方票务。\n\n票价、实际档期和场馆未完成独立核验；数据库中的价格0仅为数值占位，页面显示“票价待核实”，不表示免费。电影海报同样不代表已经上映或正在预售。\n\n本系统不开放此资料的预约、支付或出票。后续可由管理员补充可核验的官方来源、价格和档期。','海报资料',0,0,'https://gitee.com/xiaozhaobb/zhaoshibo0205-gaowang/blob/main/assests/images/zhao-poster-index.md','','用户原有本地海报及资源索引，标题仅用于素材识别；未独立核验实际档期、票价或票务授权。未迁移旧教学价格、库存或订单。','2026-12-15 22:02:02.013');
INSERT INTO `zhao_events` VALUES ('zhao-archive-concert-music-and-moon-2027','concert',NULL,'event','2027 私奔月球计划 / Music and Moon','演唱会','zhao-poster-concert-music-and-moon-2027.jpg',0.00,0,'','',NULL,'档期待核实，以官方公告为准','本地海报资料：2027 私奔月球计划 / Music and Moon\n\n这张图片由项目所有者提供，原文件保留在assests/images中。此条目恢复素材浏览、分类搜索、详情和想看收藏，不将海报标题当作实时官方票务。\n\n票价、实际档期和场馆未完成独立核验；数据库中的价格0仅为数值占位，页面显示“票价待核实”，不表示免费。电影海报同样不代表已经上映或正在预售。\n\n本系统不开放此资料的预约、支付或出票。后续可由管理员补充可核验的官方来源、价格和档期。','海报资料',0,0,'https://gitee.com/xiaozhaobb/zhaoshibo0205-gaowang/blob/main/assests/images/zhao-poster-index.md','','用户原有本地海报及资源索引，标题仅用于素材识别；未独立核验实际档期、票价或票务授权。未迁移旧教学价格、库存或订单。','2026-12-15 22:02:02.000');
INSERT INTO `zhao_events` VALUES ('zhao-archive-concert-shanyichun-chun-2-0-beijing','concert',NULL,'event','单依纯「纯妹妹2.0」演唱会·北京站','演唱会','zhao-poster-concert-shanyichun-chun-2-0-beijing.jpg',0.00,0,'北京','',NULL,'档期待核实，以官方公告为准','本地海报资料：单依纯「纯妹妹2.0」演唱会·北京站\n\n这张图片由项目所有者提供，原文件保留在assests/images中。此条目恢复素材浏览、分类搜索、详情和想看收藏，不将海报标题当作实时官方票务。\n\n票价、实际档期和场馆未完成独立核验；数据库中的价格0仅为数值占位，页面显示“票价待核实”，不表示免费。电影海报同样不代表已经上映或正在预售。\n\n本系统不开放此资料的预约、支付或出票。后续可由管理员补充可核验的官方来源、价格和档期。','海报资料',0,0,'https://gitee.com/xiaozhaobb/zhaoshibo0205-gaowang/blob/main/assests/images/zhao-poster-index.md','','用户原有本地海报及资源索引，标题仅用于素材识别；未独立核验实际档期、票价或票务授权。未迁移旧教学价格、库存或订单。','2026-12-15 22:02:02.061');
INSERT INTO `zhao_events` VALUES ('zhao-archive-concert-wangjunkai-kuanian','concert',NULL,'event','和王俊凯一起跨年','演唱会','zhao-poster-concert-wangjunkai-kuanian.jpg',0.00,0,'','',NULL,'档期待核实，以官方公告为准','本地海报资料：和王俊凯一起跨年\n\n这张图片由项目所有者提供，原文件保留在assests/images中。此条目恢复素材浏览、分类搜索、详情和想看收藏，不将海报标题当作实时官方票务。\n\n票价、实际档期和场馆未完成独立核验；数据库中的价格0仅为数值占位，页面显示“票价待核实”，不表示免费。电影海报同样不代表已经上映或正在预售。\n\n本系统不开放此资料的预约、支付或出票。后续可由管理员补充可核验的官方来源、价格和档期。','海报资料',0,0,'https://gitee.com/xiaozhaobb/zhaoshibo0205-gaowang/blob/main/assests/images/zhao-poster-index.md','','用户原有本地海报及资源索引，标题仅用于素材识别；未独立核验实际档期、票价或票务授权。未迁移旧教学价格、库存或订单。','2026-12-15 22:02:02.024');
INSERT INTO `zhao_events` VALUES ('zhao-archive-crosstalk-deyunshe-dalian','crosstalk',NULL,'event','德云社成立三十周年系列演出·大连站','相声曲艺','zhao-poster-crosstalk-deyunshe-dalian.jpg',0.00,0,'大连','',NULL,'档期待核实，以官方公告为准','本地海报资料：德云社成立三十周年系列演出·大连站\n\n这张图片由项目所有者提供，原文件保留在assests/images中。此条目恢复素材浏览、分类搜索、详情和想看收藏，不将海报标题当作实时官方票务。\n\n票价、实际档期和场馆未完成独立核验；数据库中的价格0仅为数值占位，页面显示“票价待核实”，不表示免费。电影海报同样不代表已经上映或正在预售。\n\n本系统不开放此资料的预约、支付或出票。后续可由管理员补充可核验的官方来源、价格和档期。','海报资料',0,0,'https://gitee.com/xiaozhaobb/zhaoshibo0205-gaowang/blob/main/assests/images/zhao-poster-index.md','','用户原有本地海报及资源索引，标题仅用于素材识别；未独立核验实际档期、票价或票务授权。未迁移旧教学价格、库存或订单。','2026-12-15 22:02:02.042');
INSERT INTO `zhao_events` VALUES ('zhao-archive-dance-notre-dame-de-paris','dance',NULL,'event','弗拉明戈舞剧《巴黎圣母院》','舞蹈舞剧','zhao-poster-dance-notre-dame-de-paris.jpg',0.00,0,'','',NULL,'档期待核实，以官方公告为准','本地海报资料：弗拉明戈舞剧《巴黎圣母院》\n\n这张图片由项目所有者提供，原文件保留在assests/images中。此条目恢复素材浏览、分类搜索、详情和想看收藏，不将海报标题当作实时官方票务。\n\n票价、实际档期和场馆未完成独立核验；数据库中的价格0仅为数值占位，页面显示“票价待核实”，不表示免费。电影海报同样不代表已经上映或正在预售。\n\n本系统不开放此资料的预约、支付或出票。后续可由管理员补充可核验的官方来源、价格和档期。','海报资料',0,0,'https://gitee.com/xiaozhaobb/zhaoshibo0205-gaowang/blob/main/assests/images/zhao-poster-index.md','','用户原有本地海报及资源索引，标题仅用于素材识别；未独立核验实际档期、票价或票务授权。未迁移旧教学价格、库存或订单。','2026-12-15 22:02:02.071');
INSERT INTO `zhao_events` VALUES ('zhao-archive-live-shallowend-rongqi-dalian','live',NULL,'event','浅水 SHALLOWEND「容器」巡演·大连站','Livehouse','zhao-poster-live-shallowend-rongqi-dalian.jpg',0.00,0,'大连','',NULL,'档期待核实，以官方公告为准','本地海报资料：浅水 SHALLOWEND「容器」巡演·大连站\n\n这张图片由项目所有者提供，原文件保留在assests/images中。此条目恢复素材浏览、分类搜索、详情和想看收藏，不将海报标题当作实时官方票务。\n\n票价、实际档期和场馆未完成独立核验；数据库中的价格0仅为数值占位，页面显示“票价待核实”，不表示免费。电影海报同样不代表已经上映或正在预售。\n\n本系统不开放此资料的预约、支付或出票。后续可由管理员补充可核验的官方来源、价格和档期。','海报资料',0,0,'https://gitee.com/xiaozhaobb/zhaoshibo0205-gaowang/blob/main/assests/images/zhao-poster-index.md','','用户原有本地海报及资源索引，标题仅用于素材识别；未独立核验实际档期、票价或票务授权。未迁移旧教学价格、库存或订单。','2026-12-15 22:02:02.148');
INSERT INTO `zhao_events` VALUES ('zhao-archive-live-the-samans-resource-season-2','live',NULL,'event','萨满乐队二十周年全国巡演·RE:SOURCE复原·第二季','Livehouse','zhao-poster-live-the-samans-resource-season-2.jpg',0.00,0,'','',NULL,'档期待核实，以官方公告为准','本地海报资料：萨满乐队二十周年全国巡演·RE:SOURCE复原·第二季\n\n这张图片由项目所有者提供，原文件保留在assests/images中。此条目恢复素材浏览、分类搜索、详情和想看收藏，不将海报标题当作实时官方票务。\n\n票价、实际档期和场馆未完成独立核验；数据库中的价格0仅为数值占位，页面显示“票价待核实”，不表示免费。电影海报同样不代表已经上映或正在预售。\n\n本系统不开放此资料的预约、支付或出票。后续可由管理员补充可核验的官方来源、价格和档期。','海报资料',0,0,'https://gitee.com/xiaozhaobb/zhaoshibo0205-gaowang/blob/main/assests/images/zhao-poster-index.md','','用户原有本地海报及资源索引，标题仅用于素材识别；未独立核验实际档期、票价或票务授权。未迁移旧教学价格、库存或订单。','2026-12-15 22:02:02.051');
INSERT INTO `zhao_events` VALUES ('zhao-archive-movie-avengers-5','movie',NULL,'movie','复仇者联盟5','电影','zhao-poster-movie-avengers-5.jpg',0.00,0,'','',NULL,'档期待核实，以官方公告为准','本地海报资料：复仇者联盟5\n\n这张图片由项目所有者提供，原文件保留在assests/images中。此条目恢复素材浏览、分类搜索、详情和想看收藏，不将海报标题当作实时官方票务。\n\n票价、实际档期和场馆未完成独立核验；数据库中的价格0仅为数值占位，页面显示“票价待核实”，不表示免费。电影海报同样不代表已经上映或正在预售。\n\n本系统不开放此资料的预约、支付或出票。后续可由管理员补充可核验的官方来源、价格和档期。','海报资料',0,0,'https://gitee.com/xiaozhaobb/zhaoshibo0205-gaowang/blob/main/assests/images/zhao-poster-index.md','','用户原有本地海报及资源索引，标题仅用于素材识别；未独立核验实际档期、票价或票务授权。未迁移旧教学价格、库存或订单。','2026-12-15 22:02:02.112');
INSERT INTO `zhao_events` VALUES ('zhao-archive-movie-clayface','movie',NULL,'movie','泥面人','电影','zhao-poster-movie-clayface.jpg',0.00,0,'','',NULL,'档期待核实，以官方公告为准','本地海报资料：泥面人\n\n这张图片由项目所有者提供，原文件保留在assests/images中。此条目恢复素材浏览、分类搜索、详情和想看收藏，不将海报标题当作实时官方票务。\n\n票价、实际档期和场馆未完成独立核验；数据库中的价格0仅为数值占位，页面显示“票价待核实”，不表示免费。电影海报同样不代表已经上映或正在预售。\n\n本系统不开放此资料的预约、支付或出票。后续可由管理员补充可核验的官方来源、价格和档期。','海报资料',0,0,'https://gitee.com/xiaozhaobb/zhaoshibo0205-gaowang/blob/main/assests/images/zhao-poster-index.md','','用户原有本地海报及资源索引，标题仅用于素材识别；未独立核验实际档期、票价或票务授权。未迁移旧教学价格、库存或订单。','2026-12-15 22:02:02.160');
INSERT INTO `zhao_events` VALUES ('zhao-archive-movie-hidden-love','movie',NULL,'movie','偷偷藏不住 / Hidden Love','电影','zhao-poster-movie-hidden-love.jpg',0.00,0,'','',NULL,'档期待核实，以官方公告为准','本地海报资料：偷偷藏不住 / Hidden Love\n\n这张图片由项目所有者提供，原文件保留在assests/images中。此条目恢复素材浏览、分类搜索、详情和想看收藏，不将海报标题当作实时官方票务。\n\n票价、实际档期和场馆未完成独立核验；数据库中的价格0仅为数值占位，页面显示“票价待核实”，不表示免费。电影海报同样不代表已经上映或正在预售。\n\n本系统不开放此资料的预约、支付或出票。后续可由管理员补充可核验的官方来源、价格和档期。','海报资料',0,0,'https://gitee.com/xiaozhaobb/zhaoshibo0205-gaowang/blob/main/assests/images/zhao-poster-index.md','','用户原有本地海报及资源索引，标题仅用于素材识别；未独立核验实际档期、票价或票务授权。未迁移旧教学价格、库存或订单。','2026-12-15 22:02:02.121');
INSERT INTO `zhao_events` VALUES ('zhao-archive-movie-les-miserables','movie',NULL,'movie','悲惨世界','电影','zhao-poster-movie-les-miserables.jpg',0.00,0,'','',NULL,'档期待核实，以官方公告为准','本地海报资料：悲惨世界\n\n这张图片由项目所有者提供，原文件保留在assests/images中。此条目恢复素材浏览、分类搜索、详情和想看收藏，不将海报标题当作实时官方票务。\n\n票价、实际档期和场馆未完成独立核验；数据库中的价格0仅为数值占位，页面显示“票价待核实”，不表示免费。电影海报同样不代表已经上映或正在预售。\n\n本系统不开放此资料的预约、支付或出票。后续可由管理员补充可核验的官方来源、价格和档期。','海报资料',0,0,'https://gitee.com/xiaozhaobb/zhaoshibo0205-gaowang/blob/main/assests/images/zhao-poster-index.md','','用户原有本地海报及资源索引，标题仅用于素材识别；未独立核验实际档期、票价或票务授权。未迁移旧教学价格、库存或订单。','2026-12-15 22:02:02.034');
INSERT INTO `zhao_events` VALUES ('zhao-archive-music-hong-kong-classics','music',NULL,'event','港乐经典金曲演唱会','音乐会','zhao-poster-music-hong-kong-classics.jpg',0.00,0,'','',NULL,'档期待核实，以官方公告为准','本地海报资料：港乐经典金曲演唱会\n\n这张图片由项目所有者提供，原文件保留在assests/images中。此条目恢复素材浏览、分类搜索、详情和想看收藏，不将海报标题当作实时官方票务。\n\n票价、实际档期和场馆未完成独立核验；数据库中的价格0仅为数值占位，页面显示“票价待核实”，不表示免费。电影海报同样不代表已经上映或正在预售。\n\n本系统不开放此资料的预约、支付或出票。后续可由管理员补充可核验的官方来源、价格和档期。','海报资料',0,0,'https://gitee.com/xiaozhaobb/zhaoshibo0205-gaowang/blob/main/assests/images/zhao-poster-index.md','','用户原有本地海报及资源索引，标题仅用于素材识别；未独立核验实际档期、票价或票务授权。未迁移旧教学价格、库存或订单。','2026-12-15 22:02:02.103');
INSERT INTO `zhao_events` VALUES ('zhao-archive-music-la-la-land','music',NULL,'event','爱乐之城·金曲音乐会','音乐会','zhao-poster-music-la-la-land.jpg',0.00,0,'','',NULL,'档期待核实，以官方公告为准','本地海报资料：爱乐之城·金曲音乐会\n\n这张图片由项目所有者提供，原文件保留在assests/images中。此条目恢复素材浏览、分类搜索、详情和想看收藏，不将海报标题当作实时官方票务。\n\n票价、实际档期和场馆未完成独立核验；数据库中的价格0仅为数值占位，页面显示“票价待核实”，不表示免费。电影海报同样不代表已经上映或正在预售。\n\n本系统不开放此资料的预约、支付或出票。后续可由管理员补充可核验的官方来源、价格和档期。','海报资料',0,0,'https://gitee.com/xiaozhaobb/zhaoshibo0205-gaowang/blob/main/assests/images/zhao-poster-index.md','','用户原有本地海报及资源索引，标题仅用于素材识别；未独立核验实际档期、票价或票务授权。未迁移旧教学价格、库存或订单。','2026-12-15 22:02:02.081');
INSERT INTO `zhao_events` VALUES ('zhao-archive-music-vienna-new-year','music',NULL,'event','奥地利维也纳新年之声交响乐团·新年音乐会','音乐会','zhao-poster-music-vienna-new-year.jpg',0.00,0,'','',NULL,'档期待核实，以官方公告为准','本地海报资料：奥地利维也纳新年之声交响乐团·新年音乐会\n\n这张图片由项目所有者提供，原文件保留在assests/images中。此条目恢复素材浏览、分类搜索、详情和想看收藏，不将海报标题当作实时官方票务。\n\n票价、实际档期和场馆未完成独立核验；数据库中的价格0仅为数值占位，页面显示“票价待核实”，不表示免费。电影海报同样不代表已经上映或正在预售。\n\n本系统不开放此资料的预约、支付或出票。后续可由管理员补充可核验的官方来源、价格和档期。','海报资料',0,0,'https://gitee.com/xiaozhaobb/zhaoshibo0205-gaowang/blob/main/assests/images/zhao-poster-index.md','','用户原有本地海报及资源索引，标题仅用于素材识别；未独立核验实际档期、票价或票务授权。未迁移旧教学价格、库存或订单。','2026-12-15 22:02:02.093');
INSERT INTO `zhao_events` VALUES ('zhao-course-event','zhao-course-api','zhao-course-venue','event','功能验收预约任务（非公开演出）','功能验收','zhao-upload-f17a846c3fec4194b1a307718c7e7902.png',0.00,1,'验收','接口功能验收场所','2026-12-17','','真实接口执行的课程功能验收任务，不是官方票务、观众到场或支付交易。','',49,1,'https://example.org/acceptance-only','','明确功能验收身份，隔离实例实际入库','2026-12-16 15:43:53.153');
INSERT INTO `zhao_events` VALUES ('zhao-damai-1051407453406','sport','zhao-damai-venue-82a69c9e11c988fbe7a2','event','马术 英式马术体验','体育赛事','zhao-damai-1051407453406-0f2dd8509ca1.webp',39.90,1,'廊坊','盛世·寰宇 国际马术赛事中心','2026-05-14','2026.05.14-12.31','资料整理自大麦公开首页的“体育比赛”推荐卡片。\n\n城市：廊坊。场馆：盛世·寰宇 国际马术赛事中心。公开档期：2026.05.14-12.31。\n\n来源展示价格区间：39.9元；本页金额仅表示采集时的起售价，不代表实时可售票价。\n\n本页仅提供资料浏览和想看收藏；尚未取得主办方授权，不开放本系统预约，不提供官方出票或支付。实际场次、票档和购票规则请前往官方渠道核对。','资料快照',0,0,'https://www.damai.cn/','https://detail.damai.cn/item.htm?id=1051407453406','采集时间：2026-12-15T07:29:48.345Z；来源：大麦公开首页正常浏览器显示的卡片及同页公开数据。价格/档期为采集快照；详情链接来自原卡片，未采集登录页面；不代表官方库存或预约授权。','2026-12-15 15:33:56.761');
INSERT INTO `zhao_events` VALUES ('zhao-damai-1086344643580','family','zhao-damai-venue-7151230bfe7862e917ec','event','【正版】奥特曼系列舞台剧《奥特传奇之英雄归来》','儿童亲子','zhao-damai-1086344643580-197e3593f61d.webp',180.00,1,'北京','未来剧院','2027-01-09','2027.01.09 周六','资料整理自大麦公开首页的“儿童亲子”推荐卡片。\n\n城市：北京。场馆：未来剧院。公开档期：2027.01.09 周六。\n\n来源展示价格区间：180-480元；本页金额仅表示采集时的起售价，不代表实时可售票价。\n\n本页仅提供资料浏览和想看收藏；尚未取得主办方授权，不开放本系统预约，不提供官方出票或支付。实际场次、票档和购票规则请前往官方渠道核对。','资料快照',0,0,'https://www.damai.cn/','https://detail.damai.cn/item.htm?id=1086344643580','采集时间：2026-12-15T07:29:48.345Z；来源：大麦公开首页正常浏览器显示的卡片及同页公开数据。价格/档期为采集快照；详情链接来自原卡片，未采集登录页面；不代表官方库存或预约授权。','2026-12-15 15:33:56.870');
INSERT INTO `zhao_events` VALUES ('zhao-damai-1096202582811','family','zhao-damai-venue-281a34d37e564e8a11f3','event','沉浸式海洋科学与幻想之旅舞台剧《海底两万里》','儿童亲子','zhao-damai-1096202582811-c1ca034ae1dc.webp',117.00,1,'北京','北京展览馆剧场','2027-01-09','2027.01.09 周六 14:00','资料整理自大麦公开首页的“儿童亲子”推荐卡片。\n\n城市：北京。场馆：北京展览馆剧场。公开档期：2027.01.09 周六 14:00。\n\n来源展示价格区间：117-480元；本页金额仅表示采集时的起售价，不代表实时可售票价。\n\n本页仅提供资料浏览和想看收藏；尚未取得主办方授权，不开放本系统预约，不提供官方出票或支付。实际场次、票档和购票规则请前往官方渠道核对。','资料快照',0,0,'https://www.damai.cn/','https://detail.damai.cn/item.htm?id=1096202582811','采集时间：2026-12-15T07:29:48.345Z；来源：大麦公开首页正常浏览器显示的卡片及同页公开数据。价格/档期为采集快照；详情链接来自原卡片，未采集登录页面；不代表官方库存或预约授权。','2026-12-15 15:33:56.903');
INSERT INTO `zhao_events` VALUES ('zhao-damai-1097456051484','sport','zhao-damai-venue-73a3d80444f0a1963048','event','2026-2027 赛季CBA北京首钢男篮主场赛事（首钢冰球馆）','体育赛事','zhao-damai-1097456051484-42f568273afc.webp',50.00,1,'北京','首钢冰球馆','2026-12-20','2026.12.20-12.26','资料整理自大麦公开首页的“体育比赛”推荐卡片。\n\n城市：北京。场馆：首钢冰球馆。公开档期：2026.12.20-12.26。\n\n来源展示价格区间：50-1280元；本页金额仅表示采集时的起售价，不代表实时可售票价。\n\n本页仅提供资料浏览和想看收藏；尚未取得主办方授权，不开放本系统预约，不提供官方出票或支付。实际场次、票档和购票规则请前往官方渠道核对。','资料快照',0,0,'https://www.damai.cn/','https://detail.damai.cn/item.htm?id=1097456051484','采集时间：2026-12-15T07:29:48.345Z；来源：大麦公开首页正常浏览器显示的卡片及同页公开数据。价格/档期为采集快照；详情链接来自原卡片，未采集登录页面；不代表官方库存或预约授权。','2026-12-15 15:33:56.738');
INSERT INTO `zhao_events` VALUES ('zhao-damai-1097842849588','sport','zhao-damai-venue-f4a77453b035ee232594','event','2026-2027中国排球超级联赛·北京赛区主场年票','体育赛事','zhao-damai-1097842849588-fbbd0dcd4b94.webp',400.00,1,'北京','北京越野光彩体育馆','2026-11-07','2026.11.07-2027.03.25','资料整理自大麦公开首页的“体育比赛”推荐卡片。\n\n城市：北京。场馆：北京越野光彩体育馆。公开档期：2026.11.07-2027.03.25。\n\n来源展示价格区间：400元；本页金额仅表示采集时的起售价，不代表实时可售票价。\n\n本页仅提供资料浏览和想看收藏；尚未取得主办方授权，不开放本系统预约，不提供官方出票或支付。实际场次、票档和购票规则请前往官方渠道核对。','资料快照',0,0,'https://www.damai.cn/','https://detail.damai.cn/item.htm?id=1097842849588','采集时间：2026-12-15T07:29:48.345Z；来源：大麦公开首页正常浏览器显示的卡片及同页公开数据。价格/档期为采集快照；详情链接来自原卡片，未采集登录页面；不代表官方库存或预约授权。','2026-12-15 15:33:56.687');
INSERT INTO `zhao_events` VALUES ('zhao-damai-1097867961620','family','zhao-damai-venue-cea40b3154054cbd5292','event','中国儿童艺术剧院 儿童剧《吔~北宋那个三苏家》','儿童亲子','zhao-damai-1097867961620-f6c652102bf6.webp',100.00,1,'北京','中国儿童剧场','2026-12-19','2026.12.19-2027.01.17','资料整理自大麦公开首页的“儿童亲子”推荐卡片。\n\n城市：北京。场馆：中国儿童剧场。公开档期：2026.12.19-2027.01.17。\n\n来源展示价格区间：100-380元；本页金额仅表示采集时的起售价，不代表实时可售票价。\n\n本页仅提供资料浏览和想看收藏；尚未取得主办方授权，不开放本系统预约，不提供官方出票或支付。实际场次、票档和购票规则请前往官方渠道核对。','资料快照',0,0,'https://www.damai.cn/','https://detail.damai.cn/item.htm?id=1097867961620','采集时间：2026-12-15T07:29:48.345Z；来源：大麦公开首页正常浏览器显示的卡片及同页公开数据。价格/档期为采集快照；详情链接来自原卡片，未采集登录页面；不代表官方库存或预约授权。','2026-12-15 15:33:56.833');
INSERT INTO `zhao_events` VALUES ('zhao-damai-1099226538679','family','zhao-damai-venue-63c638044d5949fd764a','event','百老汇国内唯一正版授权互动亲子科学剧《物理秀》-中文版','儿童亲子','zhao-damai-1099226538679-5771a2898d7f.webp',180.00,1,'北京','幸福东方剧院','2026-12-27','2026.12.27 周日','资料整理自大麦公开首页的“儿童亲子”推荐卡片。\n\n城市：北京。场馆：幸福东方剧院。公开档期：2026.12.27 周日。\n\n来源展示价格区间：180-480元；本页金额仅表示采集时的起售价，不代表实时可售票价。\n\n本页仅提供资料浏览和想看收藏；尚未取得主办方授权，不开放本系统预约，不提供官方出票或支付。实际场次、票档和购票规则请前往官方渠道核对。','资料快照',0,0,'https://www.damai.cn/','https://detail.damai.cn/item.htm?id=1099226538679','采集时间：2026-12-15T07:29:48.345Z；来源：大麦公开首页正常浏览器显示的卡片及同页公开数据。价格/档期为采集快照；详情链接来自原卡片，未采集登录页面；不代表官方库存或预约授权。','2026-12-15 15:33:56.936');
INSERT INTO `zhao_events` VALUES ('zhao-damai-1100265010795','family','zhao-damai-venue-bf82d9c5d4e827de4e1d','event','沉浸式互动亲子戏剧秀《童话镇小演员》|戏剧启蒙素质养成｜游戏化上台共创表演｜遛娃舞台剧儿童剧','儿童亲子','zhao-damai-1100265010795-2a4036cb0f87.webp',129.00,1,'北京','东图剧场-汇空间','2026-12-19','2026.12.19-12.27','资料整理自大麦公开首页的“儿童亲子”推荐卡片。\n\n城市：北京。场馆：东图剧场-汇空间。公开档期：2026.12.19-12.27。\n\n来源展示价格区间：129-660元；本页金额仅表示采集时的起售价，不代表实时可售票价。\n\n本页仅提供资料浏览和想看收藏；尚未取得主办方授权，不开放本系统预约，不提供官方出票或支付。实际场次、票档和购票规则请前往官方渠道核对。','资料快照',0,0,'https://www.damai.cn/','https://detail.damai.cn/item.htm?id=1100265010795','采集时间：2026-12-15T07:29:48.345Z；来源：大麦公开首页正常浏览器显示的卡片及同页公开数据。价格/档期为采集快照；详情链接来自原卡片，未采集登录页面；不代表官方库存或预约授权。','2026-12-15 15:33:56.888');
INSERT INTO `zhao_events` VALUES ('zhao-damai-1100433044141','theater','zhao-damai-venue-e8c6c5a4db35eb69b106','event','开心麻花2027贺岁音乐剧《英雄本色》——永不褪色的港影巅峰','话剧音乐剧','zhao-damai-1100433044141-7cfb20d43c05.webp',80.00,1,'北京','海淀剧院','2026-12-24','2026.12.24-2027.01.03','资料整理自大麦公开首页的“话剧歌剧”推荐卡片。\n\n城市：北京。场馆：海淀剧院。公开档期：2026.12.24-2027.01.03。\n\n来源展示价格区间：80-1080元；本页金额仅表示采集时的起售价，不代表实时可售票价。\n\n本页仅提供资料浏览和想看收藏；尚未取得主办方授权，不开放本系统预约，不提供官方出票或支付。实际场次、票档和购票规则请前往官方渠道核对。','资料快照',0,0,'https://www.damai.cn/','https://detail.damai.cn/item.htm?id=1100433044141','采集时间：2026-12-15T07:29:48.345Z；来源：大麦公开首页正常浏览器显示的卡片及同页公开数据。价格/档期为采集快照；详情链接来自原卡片，未采集登录页面；不代表官方库存或预约授权。','2026-12-15 15:33:56.610');
INSERT INTO `zhao_events` VALUES ('zhao-damai-1100550009990','concert','zhao-damai-venue-45d2881eebf2e10662df','event','李常超非同寻常 2.0 演唱会-北京','演唱会','zhao-damai-1100550009990-05555c7d5369.webp',380.00,1,'北京','首都体育馆','2027-01-16','2027.01.16 周六 19:00','资料整理自大麦公开首页的“演唱会”推荐卡片。\n\n城市：北京。场馆：首都体育馆。公开档期：2027.01.16 周六 19:00。\n\n来源展示价格区间：380-1122元；本页金额仅表示采集时的起售价，不代表实时可售票价。来源列出的演出艺人：李常超。\n\n本页仅提供资料浏览和想看收藏；尚未取得主办方授权，不开放本系统预约，不提供官方出票或支付。实际场次、票档和购票规则请前往官方渠道核对。','资料快照',0,0,'https://www.damai.cn/','https://detail.damai.cn/item.htm?id=1100550009990','采集时间：2026-12-15T07:29:48.345Z；来源：大麦公开首页正常浏览器显示的卡片及同页公开数据。价格/档期为采集快照；详情链接来自原卡片，未采集登录页面；不代表官方库存或预约授权。','2026-12-15 15:33:56.504');
INSERT INTO `zhao_events` VALUES ('zhao-damai-1100586542569','theater','zhao-damai-venue-57540a9d1c3037a837d7','event','音乐剧《献给阿尔吉侬的花束》','话剧音乐剧','zhao-damai-1100586542569-a14d136e60a9.webp',180.00,1,'北京','保利剧院','2027-01-08','2027.01.08-01.10','资料整理自大麦公开首页的“话剧歌剧”推荐卡片。\n\n城市：北京。场馆：保利剧院。公开档期：2027.01.08-01.10。\n\n来源展示价格区间：180-680元；本页金额仅表示采集时的起售价，不代表实时可售票价。\n\n本页仅提供资料浏览和想看收藏；尚未取得主办方授权，不开放本系统预约，不提供官方出票或支付。实际场次、票档和购票规则请前往官方渠道核对。','资料快照',0,0,'https://www.damai.cn/','https://detail.damai.cn/item.htm?id=1100586542569','采集时间：2026-12-15T07:29:48.345Z；来源：大麦公开首页正常浏览器显示的卡片及同页公开数据。价格/档期为采集快照；详情链接来自原卡片，未采集登录页面；不代表官方库存或预约授权。','2026-12-15 15:33:56.654');
INSERT INTO `zhao_events` VALUES ('zhao-damai-1100908207340','concert','zhao-damai-venue-420224f8b01b0e51ee7c','event','钟汉良2027「O」的N次方演唱会北京站','演唱会','zhao-damai-1100908207340-be7842a7bec2.webp',480.00,1,'北京','国家体育馆','2027-01-09','2027.01.09 周六 19:00','资料整理自大麦公开首页的“演唱会”推荐卡片。\n\n城市：北京。场馆：国家体育馆。公开档期：2027.01.09 周六 19:00。\n\n来源展示价格区间：480-1980元；本页金额仅表示采集时的起售价，不代表实时可售票价。来源列出的演出艺人：钟汉良。\n\n本页仅提供资料浏览和想看收藏；尚未取得主办方授权，不开放本系统预约，不提供官方出票或支付。实际场次、票档和购票规则请前往官方渠道核对。','资料快照',0,0,'https://www.damai.cn/','https://detail.damai.cn/item.htm?id=1100908207340','采集时间：2026-12-15T07:29:48.345Z；来源：大麦公开首页正常浏览器显示的卡片及同页公开数据。价格/档期为采集快照；详情链接来自原卡片，未采集登录页面；不代表官方库存或预约授权。','2026-12-15 15:33:56.457');
INSERT INTO `zhao_events` VALUES ('zhao-damai-1100909577695','theater','zhao-damai-venue-e8c6c5a4db35eb69b106','event','【明星场】开心麻花爆笑奇谈大戏《开心聊斋·三生PLUS》','话剧音乐剧','zhao-damai-1100909577695-906d521761f6.webp',80.00,1,'北京','海淀剧院','2026-12-19','2026.12.19-12.20','资料整理自大麦公开首页的“话剧歌剧”推荐卡片。\n\n城市：北京。场馆：海淀剧院。公开档期：2026.12.19-12.20。\n\n来源展示价格区间：80-1080元；本页金额仅表示采集时的起售价，不代表实时可售票价。来源列出的演出艺人：陈宥维。\n\n本页仅提供资料浏览和想看收藏；尚未取得主办方授权，不开放本系统预约，不提供官方出票或支付。实际场次、票档和购票规则请前往官方渠道核对。','资料快照',0,0,'https://www.damai.cn/','https://detail.damai.cn/item.htm?id=1100909577695','采集时间：2026-12-15T07:29:48.345Z；来源：大麦公开首页正常浏览器显示的卡片及同页公开数据。价格/档期为采集快照；详情链接来自原卡片，未采集登录页面；不代表官方库存或预约授权。','2026-12-15 15:33:56.574');
INSERT INTO `zhao_events` VALUES ('zhao-damai-1100927617523','concert','zhao-damai-venue-916969a294f6dac0b846','event','MEET MIKA生日会（遇见米卡生日会）','演唱会','zhao-damai-1100927617523-6fe20c0357cd.webp',280.00,1,'北京','北京LIVERSE音宇宙艺术中心','2026-12-19','2026.12.19 周六 19:30','资料整理自大麦公开首页的“演唱会”推荐卡片。\n\n城市：北京。场馆：北京LIVERSE音宇宙艺术中心。公开档期：2026.12.19 周六 19:30。\n\n来源展示价格区间：280-980元；本页金额仅表示采集时的起售价，不代表实时可售票价。来源列出的演出艺人：米卡MIKA。\n\n本页仅提供资料浏览和想看收藏；尚未取得主办方授权，不开放本系统预约，不提供官方出票或支付。实际场次、票档和购票规则请前往官方渠道核对。','资料快照',0,0,'https://www.damai.cn/','https://detail.damai.cn/item.htm?id=1100927617523','采集时间：2026-12-15T07:29:48.345Z；来源：大麦公开首页正常浏览器显示的卡片及同页公开数据。价格/档期为采集快照；详情链接来自原卡片，未采集登录页面；不代表官方库存或预约授权。','2026-12-15 15:33:56.551');
INSERT INTO `zhao_events` VALUES ('zhao-damai-1101221159714','concert','zhao-damai-venue-574db4543da8bf128bfa','event','李大奔BENZO 2026「RUNWAY TO SHOW·即刻登场」个人巡回演唱会-北京站','演唱会','zhao-damai-1101221159714-ce63fd06392e.webp',380.00,1,'北京','奥体中心体育馆','2026-12-19','2026.12.19 周六 19:00','资料整理自大麦公开首页的“演唱会”推荐卡片。\n\n城市：北京。场馆：奥体中心体育馆。公开档期：2026.12.19 周六 19:00。\n\n来源展示价格区间：380-980元；本页金额仅表示采集时的起售价，不代表实时可售票价。来源列出的演出艺人：李大奔、Melo墨龙。\n\n本页仅提供资料浏览和想看收藏；尚未取得主办方授权，不开放本系统预约，不提供官方出票或支付。实际场次、票档和购票规则请前往官方渠道核对。','资料快照',0,0,'https://www.damai.cn/','https://detail.damai.cn/item.htm?id=1101221159714','采集时间：2026-12-15T07:29:48.345Z；来源：大麦公开首页正常浏览器显示的卡片及同页公开数据。价格/档期为采集快照；详情链接来自原卡片，未采集登录页面；不代表官方库存或预约授权。','2026-12-15 15:33:56.428');
INSERT INTO `zhao_events` VALUES ('zhao-damai-1103156362037','family','zhao-damai-venue-59a22d69cb67a9a537a3','event','【限时早鸟5折】北京儿艺--丫丫三部曲之《耗子大爷起晚了》-京味儿 儿童剧','儿童亲子','zhao-damai-1103156362037-24c2403c2d12.webp',100.00,1,'北京','五棵松·爱乐汇艺术空间·都市剧场','2027-01-15','2027.01.15-01.31','资料整理自大麦公开首页的“儿童亲子”推荐卡片。\n\n城市：北京。场馆：五棵松·爱乐汇艺术空间·都市剧场。公开档期：2027.01.15-01.31。\n\n来源展示价格区间：100-850元；本页金额仅表示采集时的起售价，不代表实时可售票价。\n\n本页仅提供资料浏览和想看收藏；尚未取得主办方授权，不开放本系统预约，不提供官方出票或支付。实际场次、票档和购票规则请前往官方渠道核对。','资料快照',0,0,'https://www.damai.cn/','https://detail.damai.cn/item.htm?id=1103156362037','采集时间：2026-12-15T07:29:48.345Z；来源：大麦公开首页正常浏览器显示的卡片及同页公开数据。价格/档期为采集快照；详情链接来自原卡片，未采集登录页面；不代表官方库存或预约授权。','2026-12-15 15:33:56.852');
INSERT INTO `zhao_events` VALUES ('zhao-damai-1105081988014','theater','zhao-damai-venue-ddd59c458554eb3206af','event','刘慈欣同名科幻小说改编-- 话剧《白垩纪往事》','话剧音乐剧','zhao-damai-1105081988014-f9cb6fb3aaa6.webp',100.00,1,'北京','南锣剧场','2026-12-26','2026.12.26-2027.01.03','资料整理自大麦公开首页的“话剧歌剧”推荐卡片。\n\n城市：北京。场馆：南锣剧场。公开档期：2026.12.26-2027.01.03。\n\n来源展示价格区间：100-680元；本页金额仅表示采集时的起售价，不代表实时可售票价。来源列出的演出艺人：吴彼、张露。\n\n本页仅提供资料浏览和想看收藏；尚未取得主办方授权，不开放本系统预约，不提供官方出票或支付。实际场次、票档和购票规则请前往官方渠道核对。','资料快照',0,0,'https://www.damai.cn/','https://detail.damai.cn/item.htm?id=1105081988014','采集时间：2026-12-15T07:29:48.345Z；来源：大麦公开首页正常浏览器显示的卡片及同页公开数据。价格/档期为采集快照；详情链接来自原卡片，未采集登录页面；不代表官方库存或预约授权。','2026-12-15 15:33:56.670');
INSERT INTO `zhao_events` VALUES ('zhao-damai-1105372266936','concert','zhao-damai-venue-9cd01178b7e8b24d2885','event','艺启新年2027·未来狂想音乐演出','演唱会','zhao-damai-1105372266936-8f800f36b721.webp',118.00,1,'北京','798艺术区 第一车间区域','2026-12-31','2026.12.31-2027.01.01','资料整理自大麦公开首页的“演唱会”推荐卡片。\n\n城市：北京。场馆：798艺术区 第一车间区域。公开档期：2026.12.31-2027.01.01。\n\n来源展示价格区间：118-188元；本页金额仅表示采集时的起售价，不代表实时可售票价。\n\n本页仅提供资料浏览和想看收藏；尚未取得主办方授权，不开放本系统预约，不提供官方出票或支付。实际场次、票档和购票规则请前往官方渠道核对。','资料快照',0,0,'https://www.damai.cn/','https://detail.damai.cn/item.htm?id=1105372266936','采集时间：2026-12-15T07:29:48.345Z；来源：大麦公开首页正常浏览器显示的卡片及同页公开数据。价格/档期为采集快照；详情链接来自原卡片，未采集登录页面；不代表官方库存或预约授权。','2026-12-15 15:33:56.527');
INSERT INTO `zhao_events` VALUES ('zhao-damai-1105593152798','sport','zhao-damai-venue-eaf1ae3827a023be3b4b','event','2026-2027赛季WCBA北京首钢女篮主场赛事（首钢篮球中心）','体育赛事','zhao-damai-1105593152798-eba216c3fa62.webp',100.00,1,'北京','北京首钢篮球中心','2026-12-20','2026.12.20-2027.02.21','资料整理自大麦公开首页的“体育比赛”推荐卡片。\n\n城市：北京。场馆：北京首钢篮球中心。公开档期：2026.12.20-2027.02.21。\n\n来源展示价格区间：100元；本页金额仅表示采集时的起售价，不代表实时可售票价。\n\n本页仅提供资料浏览和想看收藏；尚未取得主办方授权，不开放本系统预约，不提供官方出票或支付。实际场次、票档和购票规则请前往官方渠道核对。','资料快照',0,0,'https://www.damai.cn/','https://detail.damai.cn/item.htm?id=1105593152798','采集时间：2026-12-15T07:29:48.345Z；来源：大麦公开首页正常浏览器显示的卡片及同页公开数据。价格/档期为采集快照；详情链接来自原卡片，未采集登录页面；不代表官方库存或预约授权。','2026-12-15 15:33:56.721');
INSERT INTO `zhao_events` VALUES ('zhao-damai-1105599954484','sport','zhao-damai-venue-af563970d82b5cc844e3','event','“津门羊年”2027天津潮白迎新春长跑节','体育赛事','zhao-damai-1105599954484-ea06c9c9b1b1.webp',139.00,1,'天津','天津市潮白河国家湿地公园','2027-01-17','2027.01.17 周日 10:00','资料整理自大麦公开首页的“体育比赛”推荐卡片。\n\n城市：天津。场馆：天津市潮白河国家湿地公园。公开档期：2027.01.17 周日 10:00。\n\n来源展示价格区间：139-169元；本页金额仅表示采集时的起售价，不代表实时可售票价。\n\n本页仅提供资料浏览和想看收藏；尚未取得主办方授权，不开放本系统预约，不提供官方出票或支付。实际场次、票档和购票规则请前往官方渠道核对。','资料快照',0,0,'https://www.damai.cn/','https://detail.damai.cn/item.htm?id=1105599954484','采集时间：2026-12-15T07:29:48.345Z；来源：大麦公开首页正常浏览器显示的卡片及同页公开数据。价格/档期为采集快照；详情链接来自原卡片，未采集登录页面；不代表官方库存或预约授权。','2026-12-15 15:33:56.793');
INSERT INTO `zhao_events` VALUES ('zhao-damai-1105918678269','family','zhao-damai-venue-9541a21ad9c83489e142','event','【正版】开心麻花2027友谊魔法狂欢舞台剧《小马宝莉：友谊音浪》','儿童亲子','zhao-damai-1105918678269-a71a3d15c884.webp',80.00,1,'北京','地质礼堂剧场','2027-01-16','2027.01.16-01.17','资料整理自大麦公开首页的“儿童亲子”推荐卡片。\n\n城市：北京。场馆：地质礼堂剧场。公开档期：2027.01.16-01.17。\n\n来源展示价格区间：80-480元；本页金额仅表示采集时的起售价，不代表实时可售票价。\n\n本页仅提供资料浏览和想看收藏；尚未取得主办方授权，不开放本系统预约，不提供官方出票或支付。实际场次、票档和购票规则请前往官方渠道核对。','资料快照',0,0,'https://www.damai.cn/','https://detail.damai.cn/item.htm?id=1105918678269','采集时间：2026-12-15T07:29:48.345Z；来源：大麦公开首页正常浏览器显示的卡片及同页公开数据。价格/档期为采集快照；详情链接来自原卡片，未采集登录页面；不代表官方库存或预约授权。','2026-12-15 15:33:56.813');
INSERT INTO `zhao_events` VALUES ('zhao-damai-1106125774331','theater','zhao-damai-venue-9439075e4906bd241963','event','音乐剧《边城》','话剧音乐剧','zhao-damai-1106125774331-35a8cb303a78.webp',180.00,1,'北京','天桥艺术中心-大剧场','2027-01-29','2027.01.29-01.31','资料整理自大麦公开首页的“话剧歌剧”推荐卡片。\n\n城市：北京。场馆：天桥艺术中心-大剧场。公开档期：2027.01.29-01.31。\n\n来源展示价格区间：180-680元；本页金额仅表示采集时的起售价，不代表实时可售票价。\n\n本页仅提供资料浏览和想看收藏；尚未取得主办方授权，不开放本系统预约，不提供官方出票或支付。实际场次、票档和购票规则请前往官方渠道核对。','资料快照',0,0,'https://www.damai.cn/','https://detail.damai.cn/item.htm?id=1106125774331','采集时间：2026-12-15T07:29:48.345Z；来源：大麦公开首页正常浏览器显示的卡片及同页公开数据。价格/档期为采集快照；详情链接来自原卡片，未采集登录页面；不代表官方库存或预约授权。','2026-12-15 15:33:56.596');
INSERT INTO `zhao_events` VALUES ('zhao-damai-1106487808712','concert','zhao-damai-venue-c1c8bf596ec56ee7f56b','event','“有点儿忘了” 2027 孟慧圆生日专场','演唱会','zhao-damai-1106487808712-bd0c8eba9904.webp',280.00,1,'北京','福浪LIVEHOUSE-福','2027-01-10','2027.01.10 周日 19:00','资料整理自大麦公开首页的“演唱会”推荐卡片。\n\n城市：北京。场馆：福浪LIVEHOUSE-福。公开档期：2027.01.10 周日 19:00。\n\n来源展示价格区间：280-380元；本页金额仅表示采集时的起售价，不代表实时可售票价。来源列出的演出艺人：孟慧圆。\n\n本页仅提供资料浏览和想看收藏；尚未取得主办方授权，不开放本系统预约，不提供官方出票或支付。实际场次、票档和购票规则请前往官方渠道核对。','资料快照',0,0,'https://www.damai.cn/','https://detail.damai.cn/item.htm?id=1106487808712','采集时间：2026-12-15T07:29:48.345Z；来源：大麦公开首页正常浏览器显示的卡片及同页公开数据。价格/档期为采集快照；详情链接来自原卡片，未采集登录页面；不代表官方库存或预约授权。','2026-12-15 15:33:56.481');
INSERT INTO `zhao_events` VALUES ('zhao-damai-1107333460187','theater','zhao-damai-venue-bda7c55fd9b4c5796433','event','原创环境式音乐剧《西风》','话剧音乐剧','zhao-damai-1107333460187-6b6b31a00774.webp',199.00,1,'北京','天桥1号・星空间・甲戌庚剧场','2026-12-19','2026.12.19-2027.01.10','资料整理自大麦公开首页的“话剧歌剧”推荐卡片。\n\n城市：北京。场馆：天桥1号・星空间・甲戌庚剧场。公开档期：2026.12.19-2027.01.10。\n\n来源展示价格区间：199-399元；本页金额仅表示采集时的起售价，不代表实时可售票价。\n\n本页仅提供资料浏览和想看收藏；尚未取得主办方授权，不开放本系统预约，不提供官方出票或支付。实际场次、票档和购票规则请前往官方渠道核对。','资料快照',0,0,'https://www.damai.cn/','https://detail.damai.cn/item.htm?id=1107333460187','采集时间：2026-12-15T07:29:48.345Z；来源：大麦公开首页正常浏览器显示的卡片及同页公开数据。价格/档期为采集快照；详情链接来自原卡片，未采集登录页面；不代表官方库存或预约授权。','2026-12-15 15:33:56.645');
INSERT INTO `zhao_events` VALUES ('zhao-damai-1107621436914','dance','zhao-damai-venue-57540a9d1c3037a837d7','event','舞蹈作品《一梦三境》','舞蹈舞剧','zhao-damai-1107621436914-a342ad3ad057.webp',180.00,1,'北京','保利剧院','2027-01-15','2027.01.15-01.17','资料整理自大麦公开首页的“话剧歌剧”推荐卡片。\n\n城市：北京。场馆：保利剧院。公开档期：2027.01.15-01.17。\n\n来源展示价格区间：180-780元；本页金额仅表示采集时的起售价，不代表实时可售票价。来源列出的演出艺人：胡阳、舞者张翰、王思龙、苏鹏。\n\n本页仅提供资料浏览和想看收藏；尚未取得主办方授权，不开放本系统预约，不提供官方出票或支付。实际场次、票档和购票规则请前往官方渠道核对。','资料快照',0,0,'https://www.damai.cn/','https://detail.damai.cn/item.htm?id=1107621436914','采集时间：2026-12-15T07:29:48.345Z；来源：大麦公开首页正常浏览器显示的卡片及同页公开数据。价格/档期为采集快照；详情链接来自原卡片，未采集登录页面；不代表官方库存或预约授权。','2026-12-15 15:33:56.628');
INSERT INTO `zhao_events` VALUES ('zhao-damai-1107838624374','sport','zhao-damai-venue-e1cb35ad142e508036b8','event','HIFIGHT格斗精英赛','体育赛事','zhao-damai-1107838624374-a7edef3f4bd8.webp',99.00,1,'北京','HIFIGHT格斗迷拳场','2026-12-19','2026.12.19-12.26','资料整理自大麦公开首页的“体育比赛”推荐卡片。\n\n城市：北京。场馆：HIFIGHT格斗迷拳场。公开档期：2026.12.19-12.26。\n\n来源展示价格区间：99-599元；本页金额仅表示采集时的起售价，不代表实时可售票价。\n\n本页仅提供资料浏览和想看收藏；尚未取得主办方授权，不开放本系统预约，不提供官方出票或支付。实际场次、票档和购票规则请前往官方渠道核对。','资料快照',0,0,'https://www.damai.cn/','https://detail.damai.cn/item.htm?id=1107838624374','采集时间：2026-12-15T07:29:48.345Z；来源：大麦公开首页正常浏览器显示的卡片及同页公开数据。价格/档期为采集快照；详情链接来自原卡片，未采集登录页面；不代表官方库存或预约授权。','2026-12-15 15:33:56.703');
INSERT INTO `zhao_events` VALUES ('zhao-damai-959294549928','sport','zhao-damai-venue-0d1df0a18ad308faf0dc','event','十渡蹦极运动票','体育赛事','zhao-damai-959294549928-dcfbea120dd5.webp',268.00,1,'北京','十渡拒马乐园','2027-04-24','2027.04.24 周六 08:00','资料整理自大麦公开首页的“体育比赛”推荐卡片。\n\n城市：北京。场馆：十渡拒马乐园。公开档期：2027.04.24 周六 08:00。\n\n来源展示价格区间：268元；本页金额仅表示采集时的起售价，不代表实时可售票价。\n\n本页仅提供资料浏览和想看收藏；尚未取得主办方授权，不开放本系统预约，不提供官方出票或支付。实际场次、票档和购票规则请前往官方渠道核对。','资料快照',0,0,'https://www.damai.cn/','https://detail.damai.cn/item.htm?id=959294549928','采集时间：2026-12-15T07:29:48.345Z；来源：大麦公开首页正常浏览器显示的卡片及同页公开数据。价格/档期为采集快照；详情链接来自原卡片，未采集登录页面；不代表官方库存或预约授权。','2026-12-15 15:33:56.777');
INSERT INTO `zhao_events` (`zhao_id`, `zhao_category`, `zhao_venue_id`, `zhao_kind`, `zhao_title`, `zhao_tag`, `zhao_image`, `zhao_price`, `zhao_price_known`, `zhao_city`, `zhao_venue`, `zhao_date`, `zhao_schedule`, `zhao_description`, `zhao_badge`, `zhao_stock`, `zhao_sale_enabled`, `zhao_source_url`, `zhao_official_url`, `zhao_source_note`, `zhao_created_at`) VALUES ('zhao-public-beijing-strawberry-2026','festival','zhao-public-venue-5222d5ab6048cdd7','event','2026北京超级草莓音乐节·历史资料','草莓音乐节 · 历史海报','zhao-real-beijing-strawberry-2026-078f499f175c.webp',0.00,0,'北京','北京世园飞行营地','2026-05-02','2026年5月2日至4日；历史档期，不是当前在售','2026北京超级草莓音乐节的官方日历档期为5月2日至4日，地点为北京世园飞行营地，活动结合音乐演出、主题舞台与户外体验。原活动介绍列有每日不同风格的演出安排。\n\n封面采用北京市政府活动日历公开的该届音乐节海报，与年份和城市一致。截至2026年12月16日，该档期已经结束。本条作为历史音乐节资料供浏览收藏，不显示成当前开票活动，也不提供本系统预约。\n\n配图说明：北京市政府活动日历的2026北京超级草莓音乐节海报；5月2日至4日已经结束。\n\n本页仅整理资料与想看收藏；未核验的票价不显示为免费，不提供官方出票、支付或虚构库存。','',0,0,'https://www.beijing.gov.cn/fwcj/calendar/whyc/69e75c1c0441c419453ae890.html','https://www.beijing.gov.cn/fwcj/calendar/whyc/69e75c1c0441c419453ae890.html','2026-12-16复核。场次来源保留原文旅公示；图片核对页：https://www.beijing.gov.cn/fwcj/calendar/whyc/69e75c1c0441c419453ae890.html；图片原始地址：https://www.beijing.gov.cn/fwcj/attachments/61602841366552021176.png；北京市政府活动日历的2026北京超级草莓音乐节海报；5月2日至4日已经结束。 图片权利归原权利人，公开可读不等于获得再分发或商业使用许可。','2026-12-16 14:44:09.541');
INSERT INTO `zhao_events` (`zhao_id`, `zhao_category`, `zhao_venue_id`, `zhao_kind`, `zhao_title`, `zhao_tag`, `zhao_image`, `zhao_price`, `zhao_price_known`, `zhao_city`, `zhao_venue`, `zhao_date`, `zhao_schedule`, `zhao_description`, `zhao_badge`, `zhao_stock`, `zhao_sale_enabled`, `zhao_source_url`, `zhao_official_url`, `zhao_source_note`, `zhao_created_at`) VALUES ('zhao-public-chensa-piano','music','zhao-public-venue-b422e21511efdcb6','event','陈萨钢琴独奏音乐会','钢琴独奏 · 官方艺人照片','zhao-real-chensa-piano-d090cdaf5957.webp',0.00,0,'北京','国家大剧院音乐厅','2026-12-17','2026年12月17日19:30公示场次','陈萨钢琴独奏音乐会列于国家大剧院2026年12月17日音乐厅演出目录，是国际钢琴系列的独奏项目。钢琴独奏以一位演奏者对作品的处理为中心，节目单、曲目顺序及返场不应在没有公告的情况下推测。\n\n封面是国家大剧院对应演出卡片使用的真实艺人照片，不是生成的人像、乐器插画或完整节目单海报。观众可通过剧院官方产品页核对曲目、入场要求及当前票务状态；本系统不承诺剩余座位。\n\n配图说明：国家大剧院移动官网陈萨钢琴独奏音乐会卡片使用的艺人照片，对应2026年12月17日音乐厅；不是自行生成的人像。\n\n本页仅整理资料与想看收藏；未核验的票价不显示为免费，不提供官方出票、支付或虚构库存。','',0,0,'https://whlyj.beijing.gov.cn/ggfw/wh/202009/t20200904_1997492.html','https://m.chncpa.org/product.html?id=10003096','2026-12-16复核。场次来源保留原文旅公示；图片核对页：https://wap.chncpa.org/；图片原始地址：https://www.chncpa.org/ycxm/202611/P020261127588537721339.jpg；国家大剧院移动官网陈萨钢琴独奏音乐会卡片使用的艺人照片，对应2026年12月17日音乐厅；不是自行生成的人像。 图片权利归原权利人，公开可读不等于获得再分发或商业使用许可。','2026-12-16 14:44:09.482');
INSERT INTO `zhao_events` (`zhao_id`, `zhao_category`, `zhao_venue_id`, `zhao_kind`, `zhao_title`, `zhao_tag`, `zhao_image`, `zhao_price`, `zhao_price_known`, `zhao_city`, `zhao_venue`, `zhao_date`, `zhao_schedule`, `zhao_description`, `zhao_badge`, `zhao_stock`, `zhao_sale_enabled`, `zhao_source_url`, `zhao_official_url`, `zhao_source_note`, `zhao_created_at`) VALUES ('zhao-public-chimelong-paradise','park','zhao-public-venue-f0a8e83eb6747bd4','event','广州长隆欢乐世界·游园资料','欢乐世界 · 官网照片','zhao-real-chimelong-paradise-3ddd5cc29e66.webp',0.00,0,'广州','长隆欢乐世界',NULL,'开放时间及适用票种以园区官方公告为准','广州长隆欢乐世界以游乐设施和主题娱乐体验为主要内容，家庭游客与刺激项目爱好者可根据身高限制、身体状况及排队安排规划游园路线。\n\n封面取自长隆欢乐世界官网园区介绍，不是AI绘制的乐园。园区部分设施可能检修、升级或停止运营，照片不代表画面内所有项目当前开放；入园日期、适用票种、天气及设施公告应以长隆官网当天信息为准。\n\n配图说明：长隆欢乐世界官网公开的园区宣传照片；具体项目是否开放以园区公告为准。\n\n本页仅整理资料与想看收藏；未核验的票价不显示为免费，不提供官方出票、支付或虚构库存。','',0,0,'https://www.chimelong.com/gz/ticket/?from=gz-hotel-chimelong','https://www.chimelong.com/gz/chimelongparadise/','2026-12-16复核。场次来源保留原文旅公示；图片核对页：https://www.chimelong.com/gz/chimelongparadise/；图片原始地址：https://cdn.chimelong.com/upload/6af898c8ccb3468d/1cf3e4b957134aea.jpg；长隆欢乐世界官网公开的园区宣传照片；具体项目是否开放以园区公告为准。 图片权利归原权利人，公开可读不等于获得再分发或商业使用许可。','2026-12-16 14:44:09.523');
INSERT INTO `zhao_events` (`zhao_id`, `zhao_category`, `zhao_venue_id`, `zhao_kind`, `zhao_title`, `zhao_tag`, `zhao_image`, `zhao_price`, `zhao_price_known`, `zhao_city`, `zhao_venue`, `zhao_date`, `zhao_schedule`, `zhao_description`, `zhao_badge`, `zhao_stock`, `zhao_sale_enabled`, `zhao_source_url`, `zhao_official_url`, `zhao_source_note`, `zhao_created_at`) VALUES ('zhao-public-deyun-guangde','crosstalk','zhao-public-venue-fe246bdf8280ff33','event','德云社相声大会·广德楼戏园','德云社 · 剧场照片','zhao-real-deyun-guangde-72d8848c0ad6.webp',0.00,0,'北京','广德楼戏园','2026-12-14','2026年12月14日至20日公示周，具体场次见来源','广德楼戏园位于北京前门大栅栏，是具有历史底蕴的戏曲、曲艺演出空间。德云社官网设有广德楼介绍页，可用于核对场馆身份；实际相声节目、演员和演出时间须另查当日公告。\n\n封面取自德云社官网的广德楼资料照片，用真实剧场环境替代通用舞台插画。照片仅说明场所，不表示某位演员一定参加本周演出。\n\n配图说明：德云社官网广德楼页面的剧场资料照片，不是演员阵容海报。\n\n本页仅整理资料与想看收藏；未核验的票价不显示为免费，不提供官方出票、支付或虚构库存。','',0,0,'https://whlyj.beijing.gov.cn/ggfw/wh/202009/t20200904_1997492.html','https://whlyj.beijing.gov.cn/ggfw/wh/202009/t20200904_1997492.html','2026-12-16复核。场次来源保留原文旅公示；图片核对页：https://www.guodegang.org/theater/theater.php?id=4；图片原始地址：https://www.guodegang.org/files/deyunshe_new/tc_theater_slide/img/1/10.jpg；德云社官网广德楼页面的剧场资料照片，不是演员阵容海报。 图片权利归原权利人，公开可读不等于获得再分发或商业使用许可。','2026-12-16 14:44:09.413');
INSERT INTO `zhao_events` (`zhao_id`, `zhao_category`, `zhao_venue_id`, `zhao_kind`, `zhao_title`, `zhao_tag`, `zhao_image`, `zhao_price`, `zhao_price_known`, `zhao_city`, `zhao_venue`, `zhao_date`, `zhao_schedule`, `zhao_description`, `zhao_badge`, `zhao_stock`, `zhao_sale_enabled`, `zhao_source_url`, `zhao_official_url`, `zhao_source_note`, `zhao_created_at`) VALUES ('zhao-public-fayzz-live','live','zhao-public-venue-905e16961a001e3a','event','Fayzz + Shanghai Qiutian 巡演2026','独立现场 · 北京站海报','zhao-real-fayzz-live-0056bb44f75f.webp',0.00,0,'北京','MAO Livehouse北京(东郎店)','2026-12-17','2026年12月17日20:00公示场次','Fayzz与Shanghai Qiutian联合巡演2026北京站，秀动公开详情页列出的场地为MAO Livehouse北京东郎店，时间为2026年12月17日20:00。两组乐队共同构成这场独立音乐现场的演出内容。\n\n封面直接对应秀动北京站条目的巡演海报，未套用上海站图片。可沿来源链接继续核对艺人介绍、当晚安排和票务规则；本系统只整理公开资料，不代理售票，也不将快照中的票价当作实时可售价格。\n\n配图说明：秀动公开北京站详情页的2026巡演海报，与北京、12月17日及参演乐队对应。\n\n本页仅整理资料与想看收藏；未核验的票价不显示为免费，不提供官方出票、支付或虚构库存。','',0,0,'https://whlyj.beijing.gov.cn/ggfw/wh/202009/t20200904_1997492.html','https://www.showstart.com/event/313403','2026-12-16复核。场次来源保留原文旅公示；图片核对页：https://www.showstart.com/event/313403；图片原始地址：https://s2.showstart.com/img/2026/1104/21/00/1cf05745d0c24a0491fa9a442345cbd0_2953_4429_1789633.0x0.jpg；秀动公开北京站详情页的2026巡演海报，与北京、12月17日及参演乐队对应。 图片权利归原权利人，公开可读不等于获得再分发或商业使用许可。','2026-12-16 14:44:09.447');
INSERT INTO `zhao_events` (`zhao_id`, `zhao_category`, `zhao_venue_id`, `zhao_kind`, `zhao_title`, `zhao_tag`, `zhao_image`, `zhao_price`, `zhao_price_known`, `zhao_city`, `zhao_venue`, `zhao_date`, `zhao_schedule`, `zhao_description`, `zhao_badge`, `zhao_stock`, `zhao_sale_enabled`, `zhao_source_url`, `zhao_official_url`, `zhao_source_note`, `zhao_created_at`) VALUES ('zhao-public-guangzhou-strawberry-2026','festival',NULL,'event','2026广州超级草莓音乐节·历史资料','广州草莓 · 历史海报','zhao-real-guangzhou-strawberry-2026-47f7065c222b.webp',0.00,0,'广州','广州南沙音乐秀场','2026-09-25','2026年9月25日至27日；历史档期，不是当前在售','广州南沙官方音乐季介绍确认，2026广州超级草莓音乐节于9月25日至27日在广州南沙音乐秀场安排三天活动，并介绍了华语流行、粤语与国际音乐人的不同主题方向。\n\n本轮重新阅读来源后补齐了此前没有提取的日期和场地，不再只写“计划待核实”。封面为同一官方文章中紧邻草莓音乐节介绍的宣传图，不借用其他音乐节照片。截至2026年12月16日该档期已经结束，仅保存历史资料，不制造实时票价和库存。\n\n配图说明：广州南沙官方音乐季介绍中的2026广州超级草莓音乐节宣传图；9月25日至27日已是历史档期。\n\n本页仅整理资料与想看收藏；未核验的票价不显示为免费，不提供官方出票、支付或虚构库存。','',0,0,'https://www.gzns.gov.cn/zwgk/zwdt/content/post_10978858.html','https://www.gzns.gov.cn/zwgk/zwdt/content/post_10978858.html','2026-12-16复核。场次来源保留原文旅公示；图片核对页：https://www.gzns.gov.cn/zwgk/zwdt/content/post_10978858.html；图片原始地址：https://www.gzns.gov.cn/img/1/1678/1678924/10978858.png；广州南沙官方音乐季介绍中的2026广州超级草莓音乐节宣传图；9月25日至27日已是历史档期。 图片权利归原权利人，公开可读不等于获得再分发或商业使用许可。','2026-12-16 14:44:09.550');
INSERT INTO `zhao_events` (`zhao_id`, `zhao_category`, `zhao_venue_id`, `zhao_kind`, `zhao_title`, `zhao_tag`, `zhao_image`, `zhao_price`, `zhao_price_known`, `zhao_city`, `zhao_venue`, `zhao_date`, `zhao_schedule`, `zhao_description`, `zhao_badge`, `zhao_stock`, `zhao_sale_enabled`, `zhao_source_url`, `zhao_official_url`, `zhao_source_note`, `zhao_created_at`) VALUES ('zhao-public-improv-comedy','comedy','zhao-public-venue-9f664e7fa00ad77a','event','即兴喜剧爆笑之夜精品秀','即兴喜剧 · 系列海报','zhao-real-improv-comedy-e9ecc7e9aae6.webp',0.00,0,'北京','北京脱口秀空间剧场','2026-12-14','2026年12月14日至20日公示周，具体场次见来源','即兴喜剧没有预先固定的完整台词，演员根据现场情境与观众建议展开表演。北京市活动日历将本系列归为话剧，地点为北京脱口秀空间剧场；本条名称及本周公示仍以北京文旅周公示为依据。\n\n封面采用公开票务页中同名系列的大笑喜剧宣传海报，不是AI插画。系列在不同场地演出，海报不表示其日期、场地或阵容适用于2026年12月14日至20日的全部场次；实际演员及入场规则请向剧场核对。\n\n配图说明：公开票务页中标为大笑喜剧“即兴喜剧爆笑之夜精品秀”的系列宣传海报；非本周指定场馆及卡司证明。\n\n本页仅整理资料与想看收藏；未核验的票价不显示为免费，不提供官方出票、支付或虚构库存。','',0,0,'https://whlyj.beijing.gov.cn/ggfw/wh/202009/t20200904_1997492.html','https://whlyj.beijing.gov.cn/ggfw/wh/202009/t20200904_1997492.html','2026-12-16复核。场次来源保留原文旅公示；图片核对页：https://yanchu.juyoufuli.com/app/performances/50829；图片原始地址：https://p0.meituan.net/myvideodistribute/cc091722effd4594771888e2829b5e265856501.png；公开票务页中标为大笑喜剧“即兴喜剧爆笑之夜精品秀”的系列宣传海报；非本周指定场馆及卡司证明。 图片权利归原权利人，公开可读不等于获得再分发或商业使用许可。','2026-12-16 14:44:09.360');
INSERT INTO `zhao_events` (`zhao_id`, `zhao_category`, `zhao_venue_id`, `zhao_kind`, `zhao_title`, `zhao_tag`, `zhao_image`, `zhao_price`, `zhao_price_known`, `zhao_city`, `zhao_venue`, `zhao_date`, `zhao_schedule`, `zhao_description`, `zhao_badge`, `zhao_stock`, `zhao_sale_enabled`, `zhao_source_url`, `zhao_official_url`, `zhao_source_note`, `zhao_created_at`) VALUES ('zhao-public-laoshe-crosstalk','crosstalk','zhao-public-venue-f8b0fa0603a036cf','event','老舍茶馆京味儿相声专场','京味儿相声 · 系列海报','zhao-real-laoshe-crosstalk-ec9e487fc1cf.webp',0.00,0,'北京','老舍茶馆','2026-12-18','2026年12月18日16:30公示场次','老舍茶馆京味儿相声专场以语言表演呈现北京曲艺文化。北京文旅周公示列有2026年12月18日16:30场次，具体节目、演员及茶座安排请向场馆核实。\n\n封面采用公开票务资料页标注为同名相声专场的系列海报，不是AI插画；海报不作为本周阵容或实时价格的证明。不要将茶馆相声专场与话剧《茶馆》或其他综艺节目混为一谈。\n\n配图说明：公开票务资料页中的“老舍茶馆京味儿相声专场”系列海报；不是当周卡司表，不将该资料站认定为主办方官网。\n\n本页仅整理资料与想看收藏；未核验的票价不显示为免费，不提供官方出票、支付或虚构库存。','',0,0,'https://whlyj.beijing.gov.cn/ggfw/wh/202009/t20200904_1997492.html','https://whlyj.beijing.gov.cn/ggfw/wh/202009/t20200904_1997492.html','2026-12-16复核。场次来源保留原文旅公示；图片核对页：https://www.laoshechaguan.cn/list/；图片原始地址：https://s.kankanpiao.com/24/10000/376/p27hfmk01E.png；公开票务资料页中的“老舍茶馆京味儿相声专场”系列海报；不是当周卡司表，不将该资料站认定为主办方官网。 图片权利归原权利人，公开可读不等于获得再分发或商业使用许可。','2026-12-16 14:44:09.430');
INSERT INTO `zhao_events` (`zhao_id`, `zhao_category`, `zhao_venue_id`, `zhao_kind`, `zhao_title`, `zhao_tag`, `zhao_image`, `zhao_price`, `zhao_price_known`, `zhao_city`, `zhao_venue`, `zhao_date`, `zhao_schedule`, `zhao_description`, `zhao_badge`, `zhao_stock`, `zhao_sale_enabled`, `zhao_source_url`, `zhao_official_url`, `zhao_source_note`, `zhao_created_at`) VALUES ('zhao-public-magic-comedy','comedy','zhao-public-venue-42d3512e3dc374f8','event','沉浸式魔术脱口秀《盒子里的奇迹》','魔术脱口秀 · 系列海报','zhao-real-magic-comedy-5e194509aa87.webp',0.00,0,'北京','南阳共享际剧场·绿盒子','2026-12-17','2026年12月17日19:30公示场次','《盒子里的奇迹》结合魔术与脱口秀，北京市活动日历将其归入曲艺，地点为南阳共享际剧场·绿盒子。观看重点是近距离互动与语言包袱，具体互动方式和入场要求以剧场通知为准。\n\n封面采用公开票务详情页的同名系列海报，该页同时标出了绿盒子场馆。海报呈现系列宣传内容，演员可能轮换，12月具体场次仍以文旅周公示与剧场当场公告交叉核对，不推测当天阵容。\n\n配图说明：公开票务页中《盒子里的奇迹》同名系列海报，页面场馆为南阳共享际剧场·绿盒子；演员以当场公告为准。\n\n本页仅整理资料与想看收藏；未核验的票价不显示为免费，不提供官方出票、支付或虚构库存。','',0,0,'https://whlyj.beijing.gov.cn/ggfw/wh/202009/t20200904_1997492.html','https://whlyj.beijing.gov.cn/ggfw/wh/202009/t20200904_1997492.html','2026-12-16复核。场次来源保留原文旅公示；图片核对页：https://yanchu.juyoufuli.com/app/performances/75295；图片原始地址：https://p0.meituan.net/myvideodistribute/66e4e44e4be91eb603246a57f924ba641489861.jpg；公开票务页中《盒子里的奇迹》同名系列海报，页面场馆为南阳共享际剧场·绿盒子；演员以当场公告为准。 图片权利归原权利人，公开可读不等于获得再分发或商业使用许可。','2026-12-16 14:44:09.395');
INSERT INTO `zhao_events` (`zhao_id`, `zhao_category`, `zhao_venue_id`, `zhao_kind`, `zhao_title`, `zhao_tag`, `zhao_image`, `zhao_price`, `zhao_price_known`, `zhao_city`, `zhao_venue`, `zhao_date`, `zhao_schedule`, `zhao_description`, `zhao_badge`, `zhao_stock`, `zhao_sale_enabled`, `zhao_source_url`, `zhao_official_url`, `zhao_source_note`, `zhao_created_at`) VALUES ('zhao-public-shanghai-disney','park','zhao-public-venue-9974c8d245e9bcfc','event','上海迪士尼乐园·游园资料','主题乐园 · 官网照片','zhao-real-shanghai-disney-4408372e09a8.webp',0.00,0,'上海','上海迪士尼乐园',NULL,'开放时间、预约和票务以园区官方当日公告为准','上海迪士尼乐园的体验包含游乐项目、舞台演出、巡游与主题餐饮。适合先按同行成员的身高、年龄及喜好选择项目，再查看当天的演出与运营安排。\n\n封面来自度假区官网游乐项目栏目，展示园区实景而非虚构景区。乐园实行日期和票种相关的入园规则；开放时间、项目维护、预约要求与票价应在出发前通过官网再次确认，本站不代替官方购票或预约。\n\n配图说明：上海迪士尼度假区官网“游乐项目”栏目配图，属于园区宣传照片，不是演出海报。\n\n本页仅整理资料与想看收藏；未核验的票价不显示为免费，不提供官方出票、支付或虚构库存。','',0,0,'https://www.shanghaidisneyresort.com/','https://www.shanghaidisneyresort.com/','2026-12-16复核。场次来源保留原文旅公示；图片核对页：https://www.shanghaidisneyresort.com/；图片原始地址：https://static.shanghaidisneyresort.com/tridion/prod/en/system/images/attraction_tcm1871-280054.jpg；上海迪士尼度假区官网“游乐项目”栏目配图，属于园区宣传照片，不是演出海报。 图片权利归原权利人，公开可读不等于获得再分发或商业使用许可。','2026-12-16 14:44:09.504');
INSERT INTO `zhao_events` (`zhao_id`, `zhao_category`, `zhao_venue_id`, `zhao_kind`, `zhao_title`, `zhao_tag`, `zhao_image`, `zhao_price`, `zhao_price_known`, `zhao_city`, `zhao_venue`, `zhao_date`, `zhao_schedule`, `zhao_description`, `zhao_badge`, `zhao_stock`, `zhao_sale_enabled`, `zhao_source_url`, `zhao_official_url`, `zhao_source_note`, `zhao_created_at`) VALUES ('zhao-public-single-comedy','comedy','zhao-public-venue-5ddbb4429a5ec093','event','单立人喜剧脱口秀专场','单立人 · 厂牌历史海报','zhao-real-single-comedy-d2405bac8877.webp',0.00,0,'北京','单立人DownTown','2026-12-14','2026年12月14日至20日公示周，具体场次见来源','北京文旅周公示列有单立人喜剧脱口秀专场，地点为单立人DownTown。脱口秀由演员以个人观察和叙述呈现段子，不同专场的演员、时长与入场规则各不相同，应以当场公告为准。\n\n目前未取得DownTown本周专场的可核验海报，因此采用单立人喜剧自发布节目站上的2026年10至11月演出季宣传图，仅用于识别厂牌。图中北京其他剧场及泸州、成都的旧排期不适用于本条，也不是本周演员名单。\n\n配图说明：单立人喜剧自发布节目站的2026年10至11月演出季宣传海报；仅识别厂牌，不是DownTown本周场次或卡司。\n\n本页仅整理资料与想看收藏；未核验的票价不显示为免费，不提供官方出票、支付或虚构库存。','',0,0,'https://whlyj.beijing.gov.cn/ggfw/wh/202009/t20200904_1997492.html','https://whlyj.beijing.gov.cn/ggfw/wh/202009/t20200904_1997492.html','2026-12-16复核。场次来源保留原文旅公示；图片核对页：https://hosting.wavpub.cn/danlirencomedy/；图片原始地址：https://hosting.wavpub.cn/danlirencomedy/wp-content/uploads/sites/59/2026/09/1-768x1024.png；单立人喜剧自发布节目站的2026年10至11月演出季宣传海报；仅识别厂牌，不是DownTown本周场次或卡司。 图片权利归原权利人，公开可读不等于获得再分发或商业使用许可。','2026-12-16 14:44:09.380');
INSERT INTO `zhao_events` (`zhao_id`, `zhao_category`, `zhao_venue_id`, `zhao_kind`, `zhao_title`, `zhao_tag`, `zhao_image`, `zhao_price`, `zhao_price_known`, `zhao_city`, `zhao_venue`, `zhao_date`, `zhao_schedule`, `zhao_description`, `zhao_badge`, `zhao_stock`, `zhao_sale_enabled`, `zhao_source_url`, `zhao_official_url`, `zhao_source_note`, `zhao_created_at`) VALUES ('zhao-public-xuxiake-dance','dance','zhao-public-venue-ea50f0748c6f4f3c','event','舞剧《徐霞客》','原创舞剧 · 真实海报','zhao-real-xuxiake-dance-fc8314d0f8fb.webp',0.00,0,'北京','国家大剧院歌剧院','2026-12-17','2026年12月17日19:00公示场次','国家大剧院与中央戏剧学院联合呈现原创舞剧《徐霞客》。作品围绕徐霞客的远行展开，通过舞蹈串联旅途、亲情与自然山川，沈培艺特邀出演“山川之灵”。\n\n北京旅游网2026年12月14日至20日演出预告列出本剧12月17日至20日在国家大剧院上演。封面使用该条预告中的同名海报；单场开演时间、演员及剧场安排以国家大剧院公告为准。\n\n配图说明：北京旅游网一周演出预告中舞剧《徐霞客》的宣传海报，对应12月17日至20日。\n\n本页仅整理资料与想看收藏；未核验的票价不显示为免费，不提供官方出票、支付或虚构库存。','',0,0,'https://whlyj.beijing.gov.cn/ggfw/wh/202009/t20200904_1997492.html','https://whlyj.beijing.gov.cn/ggfw/wh/202009/t20200904_1997492.html','2026-12-16复核。场次来源保留原文旅公示；图片核对页：https://www.visitbeijing.com.cn/article/4UR39MkkzGD；图片原始地址：https://oss-rs.visitbeijing.com.cn/imageDir/364ba43469b8e1614ae22a8a094fd7d6.png；北京旅游网一周演出预告中舞剧《徐霞客》的宣传海报，对应12月17日至20日。 图片权利归原权利人，公开可读不等于获得再分发或商业使用许可。','2026-12-16 14:44:09.464');
/*!40000 ALTER TABLE `zhao_events` ENABLE KEYS */;
UNLOCK TABLES;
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

LOCK TABLES `zhao_favorites` WRITE;
/*!40000 ALTER TABLE `zhao_favorites` DISABLE KEYS */;
INSERT INTO `zhao_favorites` VALUES ('74e828fae8e36478c6b4cba67c2a5458','fb0f5c0feed13bc6e67e1f345ccec03e','zhao-course-event');
/*!40000 ALTER TABLE `zhao_favorites` ENABLE KEYS */;
UNLOCK TABLES;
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

LOCK TABLES `zhao_files` WRITE;
/*!40000 ALTER TABLE `zhao_files` DISABLE KEYS */;
INSERT INTO `zhao_files` VALUES ('da0090238b4245e0db8fd1221b3a7cc8','2b694a342ea435968e644aeeba4fbbc7','zhao-upload-f17a846c3fec4194b1a307718c7e7902.png',399952,'2026-12-16 15:43:12.750');
/*!40000 ALTER TABLE `zhao_files` ENABLE KEYS */;
UNLOCK TABLES;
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

LOCK TABLES `zhao_orders` WRITE;
/*!40000 ALTER TABLE `zhao_orders` DISABLE KEYS */;
INSERT INTO `zhao_orders` VALUES ('711651ae16cb2a489422aab813da7821','fb0f5c0feed13bc6e67e1f345ccec03e','zhao-course-event','功能验收预约任务（非公开演出）','zhao-upload-f17a846c3fec4194b1a307718c7e7902.png',1,0.00,0.00,'completed','0bf4d6bd-b939-479f-8800-64f2ad9a0801','功能验收预约，不是购票/观演记录','2026-12-16 15:44:37.176','2026-12-16 15:44:41.212');
INSERT INTO `zhao_orders` VALUES ('ae774a040ad5478931770ae9a2908b15','fb0f5c0feed13bc6e67e1f345ccec03e','zhao-course-event','功能验收预约任务（非公开演出）','zhao-upload-f17a846c3fec4194b1a307718c7e7902.png',1,0.00,0.00,'cancelled','e8ded500-a350-4bcd-ab8b-cf99d131a52e','功能验收预约，不是购票/观演记录','2026-12-16 15:44:29.275','2026-12-16 15:44:35.252');
/*!40000 ALTER TABLE `zhao_orders` ENABLE KEYS */;
UNLOCK TABLES;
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

LOCK TABLES `zhao_reviews` WRITE;
/*!40000 ALTER TABLE `zhao_reviews` DISABLE KEYS */;
INSERT INTO `zhao_reviews` VALUES ('2efd72ab5242a244963656cfd1f7f1e1','711651ae16cb2a489422aab813da7821','fb0f5c0feed13bc6e67e1f345ccec03e','zhao-course-event',5,'【功能验收记录，不是观演口碑】预约、确认完成与评价接口实际执行。','2026-12-16 15:44:43.203');
/*!40000 ALTER TABLE `zhao_reviews` ENABLE KEYS */;
UNLOCK TABLES;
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

LOCK TABLES `zhao_sample_orders` WRITE;
/*!40000 ALTER TABLE `zhao_sample_orders` DISABLE KEYS */;
INSERT INTO `zhao_sample_orders` VALUES ('zhao-delivery-history-order','历史结构约束验收','非实际观众',1,0.00,'cancelled','仅验证保留表，运行接口不读取');
/*!40000 ALTER TABLE `zhao_sample_orders` ENABLE KEYS */;
UNLOCK TABLES;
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

LOCK TABLES `zhao_sample_reviews` WRITE;
/*!40000 ALTER TABLE `zhao_sample_reviews` DISABLE KEYS */;
INSERT INTO `zhao_sample_reviews` VALUES ('zhao-delivery-history-review','zhao-delivery-history-order',5,'历史结构约束验收，不是观演口碑');
/*!40000 ALTER TABLE `zhao_sample_reviews` ENABLE KEYS */;
UNLOCK TABLES;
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

LOCK TABLES `zhao_users` WRITE;
/*!40000 ALTER TABLE `zhao_users` DISABLE KEYS */;
INSERT INTO `zhao_users` VALUES ('2b694a342ea435968e644aeeba4fbbc7','zhaoExportAdminDisabled','zhao-export-disabled@example.org','导出验收账号-2b694a','!zhao-disabled-delivery-account','user',0,'2026-12-16 15:43:03.727');
INSERT INTO `zhao_users` VALUES ('664243c4bb1ff84d9ab096b51ef906ca','zhaoCourseManaged','zhao-course-managed@example.org','导出验收账号-664243','!zhao-disabled-delivery-account','user',0,'2026-12-16 15:44:07.733');
INSERT INTO `zhao_users` VALUES ('fb0f5c0feed13bc6e67e1f345ccec03e','zhaoCourseViewer','zhao-course-viewer@example.org','导出验收账号-fb0f5c','!zhao-disabled-delivery-account','user',0,'2026-12-16 15:44:12.162');
/*!40000 ALTER TABLE `zhao_users` ENABLE KEYS */;
UNLOCK TABLES;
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

LOCK TABLES `zhao_venues` WRITE;
/*!40000 ALTER TABLE `zhao_venues` DISABLE KEYS */;
INSERT INTO `zhao_venues` VALUES ('zhao-course-venue','venue','接口功能验收场所','验收','','','','仅用于功能验收','隔离库约束与接口验收，不是真实经营场馆','https://example.org/acceptance-only');
INSERT INTO `zhao_venues` VALUES ('zhao-damai-venue-0d1df0a18ad308faf0dc','venue','十渡拒马乐园','北京','','','','','大麦公开首页在2026-12-15T07:29:48.345Z列有此场馆及相关活动。来源提供了名称与城市，未提供可核验的街道地址、开放时间或设施，故这些字段留空，不使用虚构地址或距离。','https://www.damai.cn/');
INSERT INTO `zhao_venues` VALUES ('zhao-damai-venue-281a34d37e564e8a11f3','venue','北京展览馆剧场','北京','','','','','大麦公开首页在2026-12-15T07:29:48.345Z列有此场馆及相关活动。来源提供了名称与城市，未提供可核验的街道地址、开放时间或设施，故这些字段留空，不使用虚构地址或距离。','https://www.damai.cn/');
INSERT INTO `zhao_venues` VALUES ('zhao-damai-venue-420224f8b01b0e51ee7c','venue','国家体育馆','北京','','','','','大麦公开首页在2026-12-15T07:29:48.345Z列有此场馆及相关活动。来源提供了名称与城市，未提供可核验的街道地址、开放时间或设施，故这些字段留空，不使用虚构地址或距离。','https://www.damai.cn/');
INSERT INTO `zhao_venues` VALUES ('zhao-damai-venue-45d2881eebf2e10662df','venue','首都体育馆','北京','','','','','大麦公开首页在2026-12-15T07:29:48.345Z列有此场馆及相关活动。来源提供了名称与城市，未提供可核验的街道地址、开放时间或设施，故这些字段留空，不使用虚构地址或距离。','https://www.damai.cn/');
INSERT INTO `zhao_venues` VALUES ('zhao-damai-venue-574db4543da8bf128bfa','venue','奥体中心体育馆','北京','','','','','大麦公开首页在2026-12-15T07:29:48.345Z列有此场馆及相关活动。来源提供了名称与城市，未提供可核验的街道地址、开放时间或设施，故这些字段留空，不使用虚构地址或距离。','https://www.damai.cn/');
INSERT INTO `zhao_venues` VALUES ('zhao-damai-venue-57540a9d1c3037a837d7','venue','保利剧院','北京','','','','','大麦公开首页在2026-12-15T07:29:48.345Z列有此场馆及相关活动。来源提供了名称与城市，未提供可核验的街道地址、开放时间或设施，故这些字段留空，不使用虚构地址或距离。','https://www.damai.cn/');
INSERT INTO `zhao_venues` VALUES ('zhao-damai-venue-59a22d69cb67a9a537a3','venue','五棵松·爱乐汇艺术空间·都市剧场','北京','','','','','大麦公开首页在2026-12-15T07:29:48.345Z列有此场馆及相关活动。来源提供了名称与城市，未提供可核验的街道地址、开放时间或设施，故这些字段留空，不使用虚构地址或距离。','https://www.damai.cn/');
INSERT INTO `zhao_venues` VALUES ('zhao-damai-venue-63c638044d5949fd764a','venue','幸福东方剧院','北京','','','','','大麦公开首页在2026-12-15T07:29:48.345Z列有此场馆及相关活动。来源提供了名称与城市，未提供可核验的街道地址、开放时间或设施，故这些字段留空，不使用虚构地址或距离。','https://www.damai.cn/');
INSERT INTO `zhao_venues` VALUES ('zhao-damai-venue-7151230bfe7862e917ec','venue','未来剧院','北京','','','','','大麦公开首页在2026-12-15T07:29:48.345Z列有此场馆及相关活动。来源提供了名称与城市，未提供可核验的街道地址、开放时间或设施，故这些字段留空，不使用虚构地址或距离。','https://www.damai.cn/');
INSERT INTO `zhao_venues` VALUES ('zhao-damai-venue-73a3d80444f0a1963048','venue','首钢冰球馆','北京','','','','','大麦公开首页在2026-12-15T07:29:48.345Z列有此场馆及相关活动。来源提供了名称与城市，未提供可核验的街道地址、开放时间或设施，故这些字段留空，不使用虚构地址或距离。','https://www.damai.cn/');
INSERT INTO `zhao_venues` VALUES ('zhao-damai-venue-82a69c9e11c988fbe7a2','venue','盛世·寰宇 国际马术赛事中心','廊坊','','','','','大麦公开首页在2026-12-15T07:29:48.345Z列有此场馆及相关活动。来源提供了名称与城市，未提供可核验的街道地址、开放时间或设施，故这些字段留空，不使用虚构地址或距离。','https://www.damai.cn/');
INSERT INTO `zhao_venues` VALUES ('zhao-damai-venue-916969a294f6dac0b846','venue','北京LIVERSE音宇宙艺术中心','北京','','','','','大麦公开首页在2026-12-15T07:29:48.345Z列有此场馆及相关活动。来源提供了名称与城市，未提供可核验的街道地址、开放时间或设施，故这些字段留空，不使用虚构地址或距离。','https://www.damai.cn/');
INSERT INTO `zhao_venues` VALUES ('zhao-damai-venue-9439075e4906bd241963','venue','天桥艺术中心-大剧场','北京','','','','','大麦公开首页在2026-12-15T07:29:48.345Z列有此场馆及相关活动。来源提供了名称与城市，未提供可核验的街道地址、开放时间或设施，故这些字段留空，不使用虚构地址或距离。','https://www.damai.cn/');
INSERT INTO `zhao_venues` VALUES ('zhao-damai-venue-9541a21ad9c83489e142','venue','地质礼堂剧场','北京','','','','','大麦公开首页在2026-12-15T07:29:48.345Z列有此场馆及相关活动。来源提供了名称与城市，未提供可核验的街道地址、开放时间或设施，故这些字段留空，不使用虚构地址或距离。','https://www.damai.cn/');
INSERT INTO `zhao_venues` VALUES ('zhao-damai-venue-9cd01178b7e8b24d2885','venue','798艺术区 第一车间区域','北京','','','','','大麦公开首页在2026-12-15T07:29:48.345Z列有此场馆及相关活动。来源提供了名称与城市，未提供可核验的街道地址、开放时间或设施，故这些字段留空，不使用虚构地址或距离。','https://www.damai.cn/');
INSERT INTO `zhao_venues` VALUES ('zhao-damai-venue-af563970d82b5cc844e3','venue','天津市潮白河国家湿地公园','天津','','','','','大麦公开首页在2026-12-15T07:29:48.345Z列有此场馆及相关活动。来源提供了名称与城市，未提供可核验的街道地址、开放时间或设施，故这些字段留空，不使用虚构地址或距离。','https://www.damai.cn/');
INSERT INTO `zhao_venues` VALUES ('zhao-damai-venue-bda7c55fd9b4c5796433','venue','天桥1号・星空间・甲戌庚剧场','北京','','','','','大麦公开首页在2026-12-15T07:29:48.345Z列有此场馆及相关活动。来源提供了名称与城市，未提供可核验的街道地址、开放时间或设施，故这些字段留空，不使用虚构地址或距离。','https://www.damai.cn/');
INSERT INTO `zhao_venues` VALUES ('zhao-damai-venue-bf82d9c5d4e827de4e1d','venue','东图剧场-汇空间','北京','','','','','大麦公开首页在2026-12-15T07:29:48.345Z列有此场馆及相关活动。来源提供了名称与城市，未提供可核验的街道地址、开放时间或设施，故这些字段留空，不使用虚构地址或距离。','https://www.damai.cn/');
INSERT INTO `zhao_venues` VALUES ('zhao-damai-venue-c1c8bf596ec56ee7f56b','venue','福浪LIVEHOUSE-福','北京','','','','','大麦公开首页在2026-12-15T07:29:48.345Z列有此场馆及相关活动。来源提供了名称与城市，未提供可核验的街道地址、开放时间或设施，故这些字段留空，不使用虚构地址或距离。','https://www.damai.cn/');
INSERT INTO `zhao_venues` VALUES ('zhao-damai-venue-cea40b3154054cbd5292','venue','中国儿童剧场','北京','','','','','大麦公开首页在2026-12-15T07:29:48.345Z列有此场馆及相关活动。来源提供了名称与城市，未提供可核验的街道地址、开放时间或设施，故这些字段留空，不使用虚构地址或距离。','https://www.damai.cn/');
INSERT INTO `zhao_venues` VALUES ('zhao-damai-venue-ddd59c458554eb3206af','venue','南锣剧场','北京','','','','','大麦公开首页在2026-12-15T07:29:48.345Z列有此场馆及相关活动。来源提供了名称与城市，未提供可核验的街道地址、开放时间或设施，故这些字段留空，不使用虚构地址或距离。','https://www.damai.cn/');
INSERT INTO `zhao_venues` VALUES ('zhao-damai-venue-e1cb35ad142e508036b8','venue','HIFIGHT格斗迷拳场','北京','','','','','大麦公开首页在2026-12-15T07:29:48.345Z列有此场馆及相关活动。来源提供了名称与城市，未提供可核验的街道地址、开放时间或设施，故这些字段留空，不使用虚构地址或距离。','https://www.damai.cn/');
INSERT INTO `zhao_venues` VALUES ('zhao-damai-venue-e8c6c5a4db35eb69b106','venue','海淀剧院','北京','','','','','大麦公开首页在2026-12-15T07:29:48.345Z列有此场馆及相关活动。来源提供了名称与城市，未提供可核验的街道地址、开放时间或设施，故这些字段留空，不使用虚构地址或距离。','https://www.damai.cn/');
INSERT INTO `zhao_venues` VALUES ('zhao-damai-venue-eaf1ae3827a023be3b4b','venue','北京首钢篮球中心','北京','','','','','大麦公开首页在2026-12-15T07:29:48.345Z列有此场馆及相关活动。来源提供了名称与城市，未提供可核验的街道地址、开放时间或设施，故这些字段留空，不使用虚构地址或距离。','https://www.damai.cn/');
INSERT INTO `zhao_venues` VALUES ('zhao-damai-venue-f4a77453b035ee232594','venue','北京越野光彩体育馆','北京','','','','','大麦公开首页在2026-12-15T07:29:48.345Z列有此场馆及相关活动。来源提供了名称与城市，未提供可核验的街道地址、开放时间或设施，故这些字段留空，不使用虚构地址或距离。','https://www.damai.cn/');
INSERT INTO `zhao_venues` VALUES ('zhao-public-cinema-daguangming','cinema','大光明电影院','上海','','','','','名称来自上海文旅部门2019年度影院统计资料；不是实时经营状态证明。详细地址、营业时间与票价请向影院确认，本系统不提供电影出票。','https://whlyj.sh.gov.cn/cmsres/58/58faf673f7014d7e9f351127ddbf24b9/06d123d5dd0e819dcec934d9e50bdb2d.pdf');
INSERT INTO `zhao_venues` VALUES ('zhao-public-cinema-guotai','cinema','国泰电影院','上海','','','','','名称来自上海文旅部门2019年度影院统计资料；不是实时经营状态证明。详细地址、营业时间与票价请向影院确认，本系统不提供电影出票。','https://whlyj.sh.gov.cn/cmsres/58/58faf673f7014d7e9f351127ddbf24b9/06d123d5dd0e819dcec934d9e50bdb2d.pdf');
INSERT INTO `zhao_venues` VALUES ('zhao-public-cinema-poly-tiananmen','cinema','保利国际影城(天安门店)','北京','','','','','名称来自北京文旅2026年12月演出场所公示；不是实时经营状态证明。详细地址、营业时间与票价请向影院确认，本系统不提供电影出票。','https://whlyj.beijing.gov.cn/ggfw/wh/202009/t20200904_1997492.html');
INSERT INTO `zhao_venues` VALUES ('zhao-public-venue-42d3512e3dc374f8','venue','南阳共享际剧场·绿盒子','北京','','','','','公开来源中列出的场所名称；仅保存可核实信息，详细地址、开放状态和票务须出行前再次核对。','https://whlyj.beijing.gov.cn/ggfw/wh/202009/t20200904_1997492.html');
INSERT INTO `zhao_venues` VALUES ('zhao-public-venue-5222d5ab6048cdd7','venue','北京世园飞行营地','北京','','','','','公开来源中列出的场所名称；仅保存可核实信息，详细地址、开放状态和票务须出行前再次核对。','https://www.beijing.gov.cn/fwcj/calendar/whyc/69e75c1c0441c419453ae890.html');
INSERT INTO `zhao_venues` VALUES ('zhao-public-venue-5ddbb4429a5ec093','venue','单立人DownTown','北京','','','','','公开来源中列出的场所名称；仅保存可核实信息，详细地址、开放状态和票务须出行前再次核对。','https://whlyj.beijing.gov.cn/ggfw/wh/202009/t20200904_1997492.html');
INSERT INTO `zhao_venues` VALUES ('zhao-public-venue-905e16961a001e3a','venue','MAO Livehouse北京(东郎店)','北京','','','','','公开来源中列出的场所名称；仅保存可核实信息，详细地址、开放状态和票务须出行前再次核对。','https://whlyj.beijing.gov.cn/ggfw/wh/202009/t20200904_1997492.html');
INSERT INTO `zhao_venues` VALUES ('zhao-public-venue-9974c8d245e9bcfc','venue','上海迪士尼乐园','上海','','','','','公开来源中列出的场所名称；仅保存可核实信息，详细地址、开放状态和票务须出行前再次核对。','https://www.shanghaidisneyresort.com/');
INSERT INTO `zhao_venues` VALUES ('zhao-public-venue-9f664e7fa00ad77a','venue','北京脱口秀空间剧场','北京','','','','','公开来源中列出的场所名称；仅保存可核实信息，详细地址、开放状态和票务须出行前再次核对。','https://whlyj.beijing.gov.cn/ggfw/wh/202009/t20200904_1997492.html');
INSERT INTO `zhao_venues` VALUES ('zhao-public-venue-b422e21511efdcb6','venue','国家大剧院音乐厅','北京','','','','','公开来源中列出的场所名称；仅保存可核实信息，详细地址、开放状态和票务须出行前再次核对。','https://whlyj.beijing.gov.cn/ggfw/wh/202009/t20200904_1997492.html');
INSERT INTO `zhao_venues` VALUES ('zhao-public-venue-ea50f0748c6f4f3c','venue','国家大剧院歌剧院','北京','','','','','公开来源中列出的场所名称；仅保存可核实信息，详细地址、开放状态和票务须出行前再次核对。','https://whlyj.beijing.gov.cn/ggfw/wh/202009/t20200904_1997492.html');
INSERT INTO `zhao_venues` VALUES ('zhao-public-venue-f0a8e83eb6747bd4','venue','长隆欢乐世界','广州','','','','','公开来源中列出的场所名称；仅保存可核实信息，详细地址、开放状态和票务须出行前再次核对。','https://www.chimelong.com/gz/ticket/?from=gz-hotel-chimelong');
INSERT INTO `zhao_venues` VALUES ('zhao-public-venue-f8b0fa0603a036cf','venue','老舍茶馆','北京','','','','','公开来源中列出的场所名称；仅保存可核实信息，详细地址、开放状态和票务须出行前再次核对。','https://whlyj.beijing.gov.cn/ggfw/wh/202009/t20200904_1997492.html');
INSERT INTO `zhao_venues` VALUES ('zhao-public-venue-fe246bdf8280ff33','venue','广德楼戏园','北京','','','','','公开来源中列出的场所名称；仅保存可核实信息，详细地址、开放状态和票务须出行前再次核对。','https://whlyj.beijing.gov.cn/ggfw/wh/202009/t20200904_1997492.html');
/*!40000 ALTER TABLE `zhao_venues` ENABLE KEYS */;
UNLOCK TABLES;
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

LOCK TABLES `zhao_videos` WRITE;
/*!40000 ALTER TABLE `zhao_videos` DISABLE KEYS */;
INSERT INTO `zhao_videos` VALUES ('zhao-course-video','来源影像接口验收副本','原作：Marine Band San Diego。原来源记录为2019年3月26日的管乐演奏，非大麦在售活动现场，不关联本项目票务。仅作非商业课程影像欣赏。The appearance of U.S. Department of War (DoW) visual information does not imply or constitute DoW endorsement.','zhao-dvids-668714.mp4','zhao-dvids-668714.jpg','https://www.dvidshub.net/video/668714/marine-band-san-diego','Sgt Shekinah Lowe / Marine Band San Diego；来源：DVIDS','原页标记Public Domain；遵守来源非商业使用及非背书限制','https://www.dvidshub.net/about/copyright',0,9990);
INSERT INTO `zhao_videos` VALUES ('zhao-video-dvids-668714','真实影像｜圣迭戈管乐团演奏片段','原作：Marine Band San Diego。原来源记录为2019年3月26日的管乐演奏，非大麦在售活动现场，不关联本项目票务。仅作非商业课程影像欣赏。The appearance of U.S. Department of War (DoW) visual information does not imply or constitute DoW endorsement.','zhao-dvids-668714.mp4','zhao-dvids-668714.jpg','https://www.dvidshub.net/video/668714/marine-band-san-diego','Sgt Shekinah Lowe / Marine Band San Diego；来源：DVIDS','原页标记Public Domain；遵守来源非商业使用及非背书限制','https://www.dvidshub.net/about/copyright',1,1);
INSERT INTO `zhao_videos` VALUES ('zhao-video-dvids-703607','音乐会影像｜管乐团与合唱舞台','原作USAF Concert Band and Singing Sergeants B-roll，记录管乐团与合唱团的排演和舞台片段。 完整片段经移动端压缩，未更换原声；非大麦在售活动现场，不关联本项目票务。仅作非商业课程影像欣赏，第三方音乐等权利不因原页标签而自动消失。The appearance of U.S. Department of War visual information does not imply or constitute endorsement.','zhao-dvids-703607-mobile.mp4','zhao-dvids-703607.jpg','https://www.dvidshub.net/video/703607/usaf-concert-band-and-singing-sergeants-b-roll','Senior Master Sgt. Dennis Hoffmann / Joint Base Anacostia-Bolling；来源：DVIDS','来源标记Public Domain；仅作非商业课程欣赏，保留第三方音乐/肖像权和禁止背书等限制','https://www.dvidshub.net/about/copyright',1,2);
INSERT INTO `zhao_videos` VALUES ('zhao-video-dvids-826286','节日音乐会｜西北管乐团舞台片段','原作Navy Band Northwest圣诞音乐会片段，地点为Bangor Theater。 完整片段经移动端压缩，未更换原声；非大麦在售活动现场，不关联本项目票务。仅作非商业课程影像欣赏，第三方音乐等权利不因原页标签而自动消失。The appearance of U.S. Department of War visual information does not imply or constitute endorsement.','zhao-dvids-826286-mobile.mp4','zhao-dvids-826286.jpg','https://www.dvidshub.net/video/826286/navy-band-northwests-christmas-concert-naval-base-kitsap-bangor-theater','Petty Officer 2nd Class Emilia Hilliard / Navy Public Affairs Support Element, Det. Northwest；来源：DVIDS','来源标记Public Domain；仅作非商业课程欣赏，保留第三方音乐/肖像权和禁止背书等限制','https://www.dvidshub.net/about/copyright',1,3);
INSERT INTO `zhao_videos` VALUES ('zhao-video-dvids-991108','音乐与合唱｜跨文化演出回顾','原作USAREUR-AF Band & Chorus Social Media Reel，记录真实乐团与合唱团表演。 完整片段经移动端压缩，未更换原声；非大麦在售活动现场，不关联本项目票务。仅作非商业课程影像欣赏，第三方音乐等权利不因原页标签而自动消失。The appearance of U.S. Department of War visual information does not imply or constitute endorsement.','zhao-dvids-991108-mobile.mp4','zhao-dvids-991108.jpg','https://www.dvidshub.net/video/991108/usareur-af-band-chorus-social-media-reel','Airman 1st Class Olivia Marino / Regional Media Center AFN Europe；来源：DVIDS','来源标记Public Domain；仅作非商业课程欣赏，保留第三方音乐/肖像权和禁止背书等限制','https://www.dvidshub.net/about/copyright',1,4);
/*!40000 ALTER TABLE `zhao_videos` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;
