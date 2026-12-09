 

SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT;
SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS;
SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION;
SET NAMES utf8mb4;
SET @OLD_TIME_ZONE=@@TIME_ZONE;
SET TIME_ZONE='+00:00';
SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0;
SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0;
SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO';
/*M!100616 SET @OLD_NOTE_VERBOSITY=@@NOTE_VERBOSITY, NOTE_VERBOSITY=0 */;
DROP TABLE IF EXISTS `AdminUser`;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8mb4;
CREATE TABLE `AdminUser` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(191) NOT NULL,
  `email` varchar(191) NOT NULL,
  `passwordHash` varchar(191) NOT NULL,
  `role` enum('ADMIN','EDITOR') NOT NULL DEFAULT 'EDITOR',
  `createdAt` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `AdminUser_email_key` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
SET character_set_client = @saved_cs_client;

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `AdminUser` WRITE;
ALTER TABLE `AdminUser` DISABLE KEYS;
INSERT INTO `AdminUser` VALUES
(1,'ShivAstro Admin','admin@shivastro.in','$2a$10$gznrzPkoVZjHEtG4QtSs1uAFG560DIIfmL39DJT8LOYwSISFUUN6a','ADMIN','2026-12-08 13:47:23.065');
ALTER TABLE `AdminUser` ENABLE KEYS;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;
DROP TABLE IF EXISTS `BlogPost`;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8mb4;
CREATE TABLE `BlogPost` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `slug` varchar(191) NOT NULL,
  `titleEn` varchar(191) NOT NULL,
  `titleHi` varchar(191) DEFAULT NULL,
  `bodyEn` longtext DEFAULT NULL,
  `bodyHi` longtext DEFAULT NULL,
  `excerptEn` varchar(191) DEFAULT NULL,
  `excerptHi` varchar(191) DEFAULT NULL,
  `coverUrl` varchar(191) DEFAULT NULL,
  `tags` varchar(191) DEFAULT NULL,
  `seoTitleEn` varchar(191) DEFAULT NULL,
  `seoTitleHi` varchar(191) DEFAULT NULL,
  `seoDescEn` varchar(191) DEFAULT NULL,
  `seoDescHi` varchar(191) DEFAULT NULL,
  `published` tinyint(1) NOT NULL DEFAULT 0,
  `publishAt` datetime(3) DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `BlogPost_slug_key` (`slug`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
SET character_set_client = @saved_cs_client;

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `BlogPost` WRITE;
ALTER TABLE `BlogPost` DISABLE KEYS;
INSERT INTO `BlogPost` VALUES
(1,'understanding-shani-sade-sati-calmly','Understanding Shani Sade Sati Without Fear','शनि की साढ़ेसाती को बिना भय के समझें','<p>In Vedic Jyotish, Shani (Saturn) is the karaka of discipline, patience, and honest effort. Sade Sati is often misunderstood due to fear-based myths.</p><h2>What Sade Sati Really Means</h2><p>When Saturn transits the 12th, 1st, and 2nd houses from your natal Moon, it encourages reflection and steady responsibility. Simple ethical living, service, and patience bring balance.</p>','<p>वैदिक ज्योतिष में शनि देव को अनुशासन, धैर्य और सत्यनिष्ठ कर्म का कारक माना गया है। साढ़ेसाती को लेकर अक्सर अनावश्यक भय फैलाया जाता है।</p><h2>साढ़ेसाती का वास्तविक अर्थ</h2><p>जब शनि जन्म चंद्र से द्वादश, प्रथम और द्वितीय भाव में गोचर करते हैं, तो यह आत्म-चिंतन और जिम्मेदारी सीखने का समय होता है। संयम और सेवाभाव से जीवन संतुलित रहता है।</p>','Why Saturn’s 7.5-year transit is a period of discipline and maturity rather than fear.','शनि का साढ़े सात वर्षों का गोचर भय का नहीं, बल्कि अनुशासन और परिपक्वता का समय क्यों है।','/images/blog-1.jpg','Shani,Transit,Jyotish','Understanding Shani Sade Sati Calmly | ShivAstro','शनि साढ़ेसाती का सही अर्थ | शिव एस्ट्रो',NULL,NULL,1,'2026-12-08 13:47:23.222','2026-12-08 13:47:23.225'),
(2,'how-to-check-gemstone-authenticity','5 Things to Check Before Wearing Any Gemstone','कोई भी रत्न धारण करने से पहले 5 जरूरी बातें','<p>Gemstones are traditional Vedic adjuncts, never magic shortcuts. Always consult a qualified astrologer to verify whether a planet needs strengthening in your Kundli.</p><ul><li>Check independent lab certification</li><li>Verify carat/ratti weight</li><li>Avoid treated or synthetic stones</li></ul>','<p>रत्न पारंपरिक वैदिक सहयोगी हैं, कोई चमत्कारी शॉर्टकट नहीं। रत्न पहनने से पहले हमेशा योग्य ज्योतिषी से अपनी कुंडली के अनुसार सलाह लें।</p><ul><li>स्वतंत्र लैब प्रमाणपत्र जांचें</li><li>सही रत्ती या कैरेट वजन देखें</li><li>सिंथेटिक या ट्रीटेड रत्न से बचें</li></ul>','From birth-chart suitability to independent gemological lab reports—what actually matters.','कुंडली की अनुकूलता से लेकर स्वतंत्र लैब रिपोर्ट तक—रत्न चुनते समय क्या देखें।','/images/blog-2.jpg','Gemstones,Ratna,Guidance','Gemstone Authenticity Checklist | ShivAstro','रत्न जांच मार्गदर्शिका | शिव एस्ट्रो',NULL,NULL,1,'2026-12-08 13:47:23.222','2026-12-08 13:47:23.229'),
(3,'panchang-muhurta-daily-life','Using Panchang & Muhurta in Everyday Decisions','दैनिक जीवन में पंचांग और मुहूर्त का महत्व','<p>The Vedic Panchang harmonizes human activity with natural lunar and solar rhythms. Knowing the day’s Tithi and Nakshatra helps plan auspicious beginnings peacefully.</p>','<p>वैदिक पंचांग हमारे दैनिक कार्यों को सूर्य और चंद्र की प्राकृतिक लय के साथ जोड़ता है। तिथि और नक्षत्र की जानकारी से शुभ कार्यों की योजना शांत मन से बनाई जा सकती है।</p>','A gentle introduction to Tithi, Nakshatra, and Abhijit Muhurta.','तिथि, नक्षत्र और अभिजीत मुहूर्त का सरल परिचय।','/images/blog-3.jpg','Panchang,Muhurta,Tradition','Panchang & Muhurta Basics | ShivAstro','पंचांग और मुहूर्त का परिचय | शिव एस्ट्रो',NULL,NULL,1,'2026-12-08 13:47:23.222','2026-12-08 13:47:23.233');
ALTER TABLE `BlogPost` ENABLE KEYS;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;
DROP TABLE IF EXISTS `Book`;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8mb4;
CREATE TABLE `Book` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `titleEn` varchar(191) NOT NULL,
  `titleHi` varchar(191) DEFAULT NULL,
  `authorEn` varchar(191) DEFAULT NULL,
  `authorHi` varchar(191) DEFAULT NULL,
  `descEn` text DEFAULT NULL,
  `descHi` text DEFAULT NULL,
  `tocEn` text DEFAULT NULL,
  `tocHi` text DEFAULT NULL,
  `coverUrl` varchar(191) DEFAULT NULL,
  `pdfPath` varchar(191) DEFAULT NULL,
  `previewPdfPath` varchar(191) DEFAULT NULL,
  `previewPages` int(11) NOT NULL DEFAULT 10,
  `pages` int(11) DEFAULT NULL,
  `language` varchar(191) NOT NULL DEFAULT 'hi',
  `price` decimal(10,2) NOT NULL DEFAULT 0.00,
  `isFree` tinyint(1) NOT NULL DEFAULT 0,
  `hasHardCopy` tinyint(1) NOT NULL DEFAULT 0,
  `stock` int(11) NOT NULL DEFAULT 0,
  `featured` tinyint(1) NOT NULL DEFAULT 0,
  `active` tinyint(1) NOT NULL DEFAULT 1,
  `slug` varchar(191) NOT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `Book_slug_key` (`slug`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
SET character_set_client = @saved_cs_client;

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `Book` WRITE;
ALTER TABLE `Book` DISABLE KEYS;
INSERT INTO `Book` VALUES
(1,'Introduction to Vedic Kundli','वैदिक कुंडली परिचय','Acharya Shivprasad Shastri','आचार्य शिवप्रसाद शास्त्री','A clear beginner-friendly guide to houses, planets, and reading your own birth chart.','भाव, ग्रह और अपनी जन्म कुंडली समझने की सरल व प्रामाणिक मार्गदर्शिका।','1. Twelve Houses\n2. Nine Grahas\n3. Ascendant & Rashi\n4. Basic Dasha Reading','1. द्वादश भाव\n2. नवग्रह परिचय\n3. लग्न और राशि\n4. दशा पठन की मूल बातें','/images/book-1.jpg','/private/book-full-1.pdf','/uploads/public/book-preview-1.pdf',12,148,'hi',0.00,1,0,0,1,1,'vedic-kundli-parichay','2026-12-08 13:47:23.159'),
(2,'Mysteries of the 27 Nakshatras','२७ नक्षत्रों का रहस्य','Acharya Shivprasad Shastri','आचार्य शिवप्रसाद शास्त्री','Explore the deities, symbols, and personality nuances of all 27 lunar mansions.','सभी 27 नक्षत्रों के देवता, प्रतीक और सूक्ष्म स्वभाव का विस्तृत अध्ययन।','1. Ashwini to Bharani\n2. Pada & Navamsa\n3. Nakshatra Compatibility','1. अश्विनी से रेवती तक\n2. चरण और नवांश\n3. नक्षत्र मिलान','/images/book-2.jpg','/private/book-full-2.pdf','/uploads/public/book-preview-2.pdf',10,220,'hi',299.00,0,1,35,1,1,'nakshatra-rahasya','2026-12-08 13:47:23.165'),
(3,'Classical Graha Shanti Handbook','शास्त्रीय ग्रह शांति पद्धति','Pandit Raghavendra Mishra','पंडित राघवेंद्र मिश्र','Traditional mantra, dana, and simple daily practices for planetary harmony.','ग्रह सामंजस्य के लिए पारंपरिक मंत्र, दान और सरल दैनिक आचरण।','1. Surya & Chandra\n2. Mangala & Budha\n3. Guru & Shukra\n4. Shani, Rahu & Ketu','1. सूर्य एवं चंद्र\n2. मंगल एवं बुध\n3. गुरु एवं शुक्र\n4. शनि, राहु एवं केतु','/images/book-3.jpg','/private/book-full-3.pdf','/uploads/public/book-preview-3.pdf',8,184,'hi',249.00,0,1,20,1,1,'graha-shanti-paddhati','2026-12-08 13:47:23.172'),
(4,'Vastu for Peaceful Modern Homes','आधुनिक घरों के लिए सरल वास्तु','Dr. Meenakshi Joshi','डॉ. मीनाक्षी जोशी','Practical directional principles for apartments and independent homes without structural demolition.','बिना तोड़-फोड़ के फ्लैट और स्वतंत्र घरों के लिए व्यावहारिक वास्तु सिद्धांत।','1. Five Elements\n2. Entrance & Kitchen\n3. Bedroom & Study','1. पंचतत्व संतुलन\n2. मुख्य द्वार व रसोई\n3. शयनकक्ष व अध्ययन कक्ष','/images/book-4.jpg','/private/book-full-4.pdf','/uploads/public/book-preview-4.pdf',10,160,'en',349.00,0,1,25,0,1,'vastu-for-modern-homes','2026-12-08 13:47:23.177'),
(5,'Understanding the Hindu Panchang','हिंदू पंचांग कैसे देखें','ShivAstro Research','शिव एस्ट्रो शोध संस्थान','Learn Tithi, Vara, Nakshatra, Yoga, and Karana in everyday life.','दैनिक जीवन में तिथि, वार, नक्षत्र, योग और करण को समझने की संक्षिप्त पुस्तिका।','1. Tithi System\n2. Shukla & Krishna Paksha\n3. Auspicious Muhurta','1. तिथि व्यवस्था\n2. शुक्ल व कृष्ण पक्ष\n3. शुभ मुहूर्त विचार','/images/book-1.jpg','/private/book-full-5.pdf','/uploads/public/book-preview-5.pdf',10,72,'hi',0.00,1,0,0,0,1,'panchang-basics-free','2026-12-08 13:47:23.181'),
(6,'Authentic Ratna Pariksha Guide','प्रामाणिक रत्न परीक्षा मार्गदर्शिका','Dr. Meenakshi Joshi','डॉ. मीनाक्षी जोशी','How to evaluate natural gemstones, lab certificates, and planetary suitability.','प्राकृतिक रत्नों, लैब प्रमाणपत्रों और ग्रह अनुकूलता की जांच कैसे करें।','1. Navratna Overview\n2. Lab Testing\n3. Wearing Vidhi','1. नवरत्न परिचय\n2. लैब परीक्षण\n3. धारण विधि','/images/book-2.jpg','/private/book-full-6.pdf','/uploads/public/book-preview-6.pdf',10,196,'en',399.00,0,0,0,0,1,'ratna-pariksha-guide','2026-12-08 13:47:23.187'),
(7,'Brihat Parashara Hora (Commentary)','बृहत् पाराशर होरा शास्त्र (सरल व्याख्या)','Acharya Shivprasad Shastri','आचार्य शिवप्रसाद शास्त्री','Accessible Hindi and English commentary on classical Parashari planetary yoga and dasha principles.','पाराशरी ग्रह योग और दशा सिद्धांतों की सरल एवं प्रामाणिक व्याख्या।','1. Shodashvarga\n2. Raja Yoga\n3. Vimshottari Dasha','1. षोडशवर्ग\n2. राजयोग\n3. विंशोत्तरी दशा','/images/book-3.jpg','/private/book-full-3.pdf','/uploads/public/book-preview-3.pdf',12,310,'hi',449.00,0,1,20,1,1,'brihat-parashara-saral-vyakhya','2026-12-08 23:22:35.896'),
(8,'Muhurta Chintamani Essentials','मुहूर्त चिंतामणि मार्गदर्शिका','Pandit Raghavendra Mishra','पंडित राघवेंद्र मिश्र','Practical guide to choosing auspicious timings for griha pravesh, vivaha, and daily beginnings.','गृह प्रवेश, विवाह और शुभ कार्यों के लिए मुहूर्त चयन की सरल मार्गदर्शिका।','1. Panchang Shuddhi\n2. Griha Pravesh\n3. Vivaha Muhurta','1. पंचांग शुद्धि\n2. गृह प्रवेश\n3. विवाह मुहूर्त','/images/book-4.jpg','/private/book-full-4.pdf','/uploads/public/book-preview-4.pdf',10,96,'hi',0.00,1,0,0,1,1,'muhurta-chintamani-guide','2026-12-08 23:22:35.896');
ALTER TABLE `Book` ENABLE KEYS;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;
DROP TABLE IF EXISTS `Consultation`;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8mb4;
CREATE TABLE `Consultation` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(191) NOT NULL,
  `place` varchar(191) NOT NULL,
  `mobile` varchar(191) NOT NULL,
  `birthDate` datetime(3) NOT NULL,
  `birthTime` varchar(191) DEFAULT NULL,
  `question` text DEFAULT NULL,
  `language` varchar(191) NOT NULL DEFAULT 'hi',
  `expertId` int(11) DEFAULT NULL,
  `status` enum('NEW','CONTACTED','CONFIRMED','DONE','CANCELLED') NOT NULL DEFAULT 'NEW',
  `notes` text DEFAULT NULL,
  `consent` tinyint(1) NOT NULL DEFAULT 1,
  `createdAt` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  KEY `Consultation_status_createdAt_idx` (`status`,`createdAt`),
  KEY `Consultation_expertId_fkey` (`expertId`),
  CONSTRAINT `Consultation_expertId_fkey` FOREIGN KEY (`expertId`) REFERENCES `Expert` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
SET character_set_client = @saved_cs_client;

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `Consultation` WRITE;
ALTER TABLE `Consultation` DISABLE KEYS;
INSERT INTO `Consultation` VALUES
(1,'Aarav Sharma','Varanasi','+919876543210','1995-05-15 00:00:00.000',NULL,NULL,'hi',NULL,'NEW',NULL,1,'2026-12-08 13:48:38.818');
ALTER TABLE `Consultation` ENABLE KEYS;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;
DROP TABLE IF EXISTS `ContactMessage`;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8mb4;
CREATE TABLE `ContactMessage` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(191) NOT NULL,
  `mobile` varchar(191) NOT NULL,
  `message` text NOT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
SET character_set_client = @saved_cs_client;

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ContactMessage` WRITE;
ALTER TABLE `ContactMessage` DISABLE KEYS;
INSERT INTO `ContactMessage` VALUES
(1,'Test Seeker','+919876543210','Hello ShivAstro team','2026-12-08 17:44:19.611');
ALTER TABLE `ContactMessage` ENABLE KEYS;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;
DROP TABLE IF EXISTS `Expert`;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8mb4;
CREATE TABLE `Expert` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nameEn` varchar(191) NOT NULL,
  `nameHi` varchar(191) DEFAULT NULL,
  `specialityEn` varchar(191) DEFAULT NULL,
  `specialityHi` varchar(191) DEFAULT NULL,
  `bioEn` text DEFAULT NULL,
  `bioHi` text DEFAULT NULL,
  `photoUrl` varchar(191) DEFAULT NULL,
  `experienceYears` int(11) NOT NULL DEFAULT 0,
  `languages` varchar(191) DEFAULT NULL,
  `whatsapp` varchar(191) DEFAULT NULL,
  `rating` decimal(2,1) NOT NULL DEFAULT 5.0,
  `featured` tinyint(1) NOT NULL DEFAULT 0,
  `active` tinyint(1) NOT NULL DEFAULT 1,
  `sortOrder` int(11) NOT NULL DEFAULT 0,
  `createdAt` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
SET character_set_client = @saved_cs_client;

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `Expert` WRITE;
ALTER TABLE `Expert` DISABLE KEYS;
INSERT INTO `Expert` VALUES
(1,'Acharya Rajkumar Gaur','आचार्य राजकुमार गौड़','Director & Specialist: Marriage, Mool Graha, Kaalsarp & Pitra Dosha','निदेशक एवं विशेषज्ञ: विवाह, मूल ग्रह शांति, कालसर्प व पितृ दोष निवारण','Director of Shiv Astro Group (The Astrologer Department Of Aryavart). Specialist in Kundli analysis, PDF Horoscope, Marriage, Mool Graha Shanti, Kaalsarp Dosha, Pitra Dosha, Sunderkand, Ramkatha & Shrimad Bhagwat Katha.','शिव एस्ट्रो ग्रुप (द एस्ट्रोलॉजर डिपार्टमेंट ऑफ आर्यावर्त) के निदेशक। जन्म कुंडली विश्लेषण, PDF कुंडली, विवाह, मूल ग्रह शांति, कालसर्प दोष, पितृ दोष, सुंदरकांड, रामकथा एवं श्रीमद्भागवत कथा के विशेषज्ञ।','/images/expert-1.jpg',24,'Hindi, English, Sanskrit','919027120851',4.9,1,1,1,'2026-12-08 13:47:23.150'),
(2,'Dr. Meenakshi Joshi','डॉ. मीनाक्षी जोशी','Vastu Shastra & Gemstone Guidance','वास्तु शास्त्र एवं रत्न परामर्श','Ph.D. in Jyotish Shastra with 16 years guiding residential and office Vastu.','ज्योतिष शास्त्र में पीएच.डी., गृह एवं कार्यस्थल वास्तु में 16 वर्षों का अनुभव।','/images/expert-2.jpg',16,'Hindi, English','919876543210',4.9,1,1,2,'2026-12-08 13:47:23.150'),
(3,'Pandit Raghavendra Mishra','पंडित राघवेंद्र मिश्र','Prashna Kundli, Dasha & Remedies','प्रश्न कुंडली, दशा एवं वैदिक उपाय','Specialist in Prashna Shastra and planetary transit analysis for 14 years.','प्रश्न शास्त्र और ग्रह गोचर विश्लेषण में 14 वर्षों के विशेषज्ञ।','/images/expert-3.jpg',14,'Hindi, English','919876543210',4.8,1,1,3,'2026-12-08 13:47:23.150');
ALTER TABLE `Expert` ENABLE KEYS;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;
DROP TABLE IF EXISTS `MessageLog`;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8mb4;
CREATE TABLE `MessageLog` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `toNumber` varchar(191) NOT NULL,
  `template` varchar(191) NOT NULL,
  `payload` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`payload`)),
  `status` varchar(191) NOT NULL,
  `error` text DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
SET character_set_client = @saved_cs_client;

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `MessageLog` WRITE;
ALTER TABLE `MessageLog` DISABLE KEYS;
INSERT INTO `MessageLog` VALUES
(1,'919876543210','booking_confirmation','{\"consultationId\":1,\"language\":\"hi\",\"text\":\"नमस्ते Aarav Sharma जी, शिव एस्ट्रो में आपकी परामर्श बुकिंग (#1) प्राप्त हो गई है। हमारी टीम शीघ्र ही आपसे WhatsApp/कॉल पर संपर्क करेगी।\",\"waLink\":\"https://wa.me/919876543210?text=%E0%A4%A8%E0%A4%AE%E0%A4%B8%E0%A5%8D%E0%A4%A4%E0%A5%87%20Aarav%20Sharma%20%E0%A4%9C%E0%A5%80%2C%20%E0%A4%B6%E0%A4%BF%E0%A4%B5%20%E0%A4%8F%E0%A4%B8%E0%A5%8D%E0%A4%9F%E0%A5%8D%E0%A4%B0%E0%A5%8B%20%E0%A4%AE%E0%A5%87%E0%A4%82%20%E0%A4%86%E0%A4%AA%E0%A4%95%E0%A5%80%20%E0%A4%AA%E0%A4%B0%E0%A4%BE%E0%A4%AE%E0%A4%B0%E0%A5%8D%E0%A4%B6%20%E0%A4%AC%E0%A5%81%E0%A4%95%E0%A4%BF%E0%A4%82%E0%A4%97%20(%231)%20%E0%A4%AA%E0%A5%8D%E0%A4%B0%E0%A4%BE%E0%A4%AA%E0%A5%8D%E0%A4%A4%20%E0%A4%B9%E0%A5%8B%20%E0%A4%97%E0%A4%88%20%E0%A4%B9%E0%A5%88%E0%A5%A4%20%E0%A4%B9%E0%A4%AE%E0%A4%BE%E0%A4%B0%E0%A5%80%20%E0%A4%9F%E0%A5%80%E0%A4%AE%20%E0%A4%B6%E0%A5%80%E0%A4%98%E0%A5%8D%E0%A4%B0%20%E0%A4%B9%E0%A5%80%20%E0%A4%86%E0%A4%AA%E0%A4%B8%E0%A5%87%20WhatsApp%2F%E0%A4%95%E0%A5%89%E0%A4%B2%20%E0%A4%AA%E0%A4%B0%20%E0%A4%B8%E0%A4%82%E0%A4%AA%E0%A4%B0%E0%A5%8D%E0%A4%95%20%E0%A4%95%E0%A4%B0%E0%A5%87%E0%A4%97%E0%A5%80%E0%A5%A4\"}','LINK_FALLBACK',NULL,'2026-12-08 13:48:38.825'),
(2,'919876543210','admin_booking_alert','{\"consultationId\":1,\"text\":\"New ShivAstro Booking #1\\nName: Aarav Sharma\\nPlace: Varanasi\\nMobile: +919876543210\\nExpert: Any Expert\\nLanguage: HI\",\"waLink\":\"https://wa.me/919876543210?text=New%20ShivAstro%20Booking%20%231%0AName%3A%20Aarav%20Sharma%0APlace%3A%20Varanasi%0AMobile%3A%20%2B919876543210%0AExpert%3A%20Any%20Expert%0ALanguage%3A%20HI\"}','LINK_FALLBACK',NULL,'2026-12-08 13:48:38.832'),
(3,'919876543210','order_received','{\"orderId\":1,\"text\":\"New Order #1: २७ नक्षत्रों का रहस्य x1 (₹299) by E2E Test Buyer\",\"waLink\":\"https://wa.me/919876543210?text=New%20Order%20%231%3A%20%E0%A5%A8%E0%A5%AD%20%E0%A4%A8%E0%A4%95%E0%A5%8D%E0%A4%B7%E0%A4%A4%E0%A5%8D%E0%A4%B0%E0%A5%8B%E0%A4%82%20%E0%A4%95%E0%A4%BE%20%E0%A4%B0%E0%A4%B9%E0%A4%B8%E0%A5%8D%E0%A4%AF%20x1%20(%E2%82%B9299)%20by%20E2E%20Test%20Buyer\"}','LINK_FALLBACK',NULL,'2026-12-08 17:44:19.270'),
(4,'919876543210','payment_confirmed','{\"orderId\":1,\"downloadUrl\":\"http://localhost:4000/api/download/MS4yLjE3OTczNTY2NTk1ODQuOWFkYzNjZWEyMWU1ZTk2Mjc4ODFhOTY0NTZlOTk2ZDcuNDJjZjc5NDUxMmE5NmRiMDc2MGY4NmU2M2Y1NGIxYTg4ZjMxOTRlNWNkYzc4ZjFjZTQ0MTUzNGEyZDViNGVlMQ\",\"text\":\"नमस्ते E2E Test Buyer, आपका शिव एस्ट्रो ऑर्डर #1 भुगतान सत्यापित हो गया है। पुस्तक डाउनलोड लिंक (7 दिन वैध): http://localhost:4000/api/download/MS4yLjE3OTczNTY2NTk1ODQuOWFkYzNjZWEyMWU1ZTk2Mjc4ODFhOTY0NTZlOTk2ZDcuNDJjZjc5NDUxMmE5NmRiMDc2MGY4NmU2M2Y1NGIxYTg4ZjMxOTRlNWNkYzc4ZjFjZTQ0MTUzNGEyZDViNGVlMQ\",\"waLink\":\"https://wa.me/919876543210?text=%E0%A4%A8%E0%A4%AE%E0%A4%B8%E0%A5%8D%E0%A4%A4%E0%A5%87%20E2E%20Test%20Buyer%2C%20%E0%A4%86%E0%A4%AA%E0%A4%95%E0%A4%BE%20%E0%A4%B6%E0%A4%BF%E0%A4%B5%20%E0%A4%8F%E0%A4%B8%E0%A5%8D%E0%A4%9F%E0%A5%8D%E0%A4%B0%E0%A5%8B%20%E0%A4%91%E0%A4%B0%E0%A5%8D%E0%A4%A1%E0%A4%B0%20%231%20%E0%A4%AD%E0%A5%81%E0%A4%97%E0%A4%A4%E0%A4%BE%E0%A4%A8%20%E0%A4%B8%E0%A4%A4%E0%A5%8D%E0%A4%AF%E0%A4%BE%E0%A4%AA%E0%A4%BF%E0%A4%A4%20%E0%A4%B9%E0%A5%8B%20%E0%A4%97%E0%A4%AF%E0%A4%BE%20%E0%A4%B9%E0%A5%88%E0%A5%A4%20%E0%A4%AA%E0%A5%81%E0%A4%B8%E0%A5%8D%E0%A4%A4%E0%A4%95%20%E0%A4%A1%E0%A4%BE%E0%A4%89%E0%A4%A8%E0%A4%B2%E0%A5%8B%E0%A4%A1%20%E0%A4%B2%E0%A4%BF%E0%A4%82%E0%A4%95%20(7%20%E0%A4%A6%E0%A4%BF%E0%A4%A8%20%E0%A4%B5%E0%A5%88%E0%A4%A7)%3A%20http%3A%2F%2Flocalhost%3A4000%2Fapi%2Fdownload%2FMS4yLjE3OTczNTY2NTk1ODQuOWFkYzNjZWEyMWU1ZTk2Mjc4ODFhOTY0NTZlOTk2ZDcuNDJjZjc5NDUxMmE5NmRiMDc2MGY4NmU2M2Y1NGIxYTg4ZjMxOTRlNWNkYzc4ZjFjZTQ0MTUzNGEyZDViNGVlMQ\"}','LINK_FALLBACK',NULL,'2026-12-08 17:44:19.593');
ALTER TABLE `MessageLog` ENABLE KEYS;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;
DROP TABLE IF EXISTS `Order`;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8mb4;
CREATE TABLE `Order` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `type` enum('BOOK','PRODUCT') NOT NULL,
  `bookId` int(11) DEFAULT NULL,
  `productId` int(11) DEFAULT NULL,
  `name` varchar(191) NOT NULL,
  `mobile` varchar(191) NOT NULL,
  `address` text DEFAULT NULL,
  `quantity` int(11) NOT NULL DEFAULT 1,
  `amount` decimal(10,2) NOT NULL,
  `status` enum('PENDING','PAID','SHIPPED','DELIVERED','CANCELLED') NOT NULL DEFAULT 'PENDING',
  `paymentProofUrl` varchar(191) DEFAULT NULL,
  `trackingNo` varchar(191) DEFAULT NULL,
  `downloadToken` varchar(191) DEFAULT NULL,
  `tokenExpires` datetime(3) DEFAULT NULL,
  `language` varchar(191) NOT NULL DEFAULT 'hi',
  `createdAt` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  KEY `Order_status_idx` (`status`),
  KEY `Order_bookId_fkey` (`bookId`),
  KEY `Order_productId_fkey` (`productId`),
  CONSTRAINT `Order_bookId_fkey` FOREIGN KEY (`bookId`) REFERENCES `Book` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `Order_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `Product` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
SET character_set_client = @saved_cs_client;

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `Order` WRITE;
ALTER TABLE `Order` DISABLE KEYS;
INSERT INTO `Order` VALUES
(1,'BOOK',2,NULL,'E2E Test Buyer','+919876543210',NULL,1,299.00,'PAID','/uploads/public/de14c602-10f5-4f9d-bf50-437d0bd79125.jpg',NULL,'MS4yLjE3OTczNTY2NTk1ODQuOWFkYzNjZWEyMWU1ZTk2Mjc4ODFhOTY0NTZlOTk2ZDcuNDJjZjc5NDUxMmE5NmRiMDc2MGY4NmU2M2Y1NGIxYTg4ZjMxOTRlNWNkYzc4ZjFjZTQ0MTUzNGEyZDViNGVlMQ','2026-12-15 17:44:19.584','hi','2026-12-08 17:44:19.252');
ALTER TABLE `Order` ENABLE KEYS;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;
DROP TABLE IF EXISTS `Product`;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8mb4;
CREATE TABLE `Product` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nameEn` varchar(191) NOT NULL,
  `nameHi` varchar(191) DEFAULT NULL,
  `descEn` text DEFAULT NULL,
  `descHi` text DEFAULT NULL,
  `category` varchar(191) NOT NULL,
  `planet` varchar(191) DEFAULT NULL,
  `rashi` varchar(191) DEFAULT NULL,
  `carat` decimal(6,2) DEFAULT NULL,
  `price` decimal(10,2) NOT NULL,
  `stock` int(11) NOT NULL DEFAULT 0,
  `certified` tinyint(1) NOT NULL DEFAULT 0,
  `certificateUrl` varchar(191) DEFAULT NULL,
  `images` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`images`)),
  `featured` tinyint(1) NOT NULL DEFAULT 0,
  `active` tinyint(1) NOT NULL DEFAULT 1,
  `slug` varchar(191) NOT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `Product_slug_key` (`slug`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
SET character_set_client = @saved_cs_client;

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `Product` WRITE;
ALTER TABLE `Product` DISABLE KEYS;
INSERT INTO `Product` VALUES
(1,'Natural Certified Ruby (Manikya)','प्रामाणिक माणिक्य (रूबी)','Lab-certified natural Ruby associated with Surya (Sun). Consult an astrologer before wearing.','सूर्य ग्रह से संबंधित लैब-प्रमाणित प्राकृतिक माणिक्य। धारण करने से पूर्व परामर्श लें।','Ruby','Sun','Leo',4.25,12500.00,6,1,'/uploads/public/cert-sample.svg','[\"/images/gem-1.jpg\"]',1,1,'natural-burmese-ruby','2026-12-08 13:47:23.193'),
(2,'Natural Basra-Style Pearl (Moti)','प्राकृतिक मोती (पर्ल)','Lustrous certified natural Pearl associated with Chandra (Moon).','चंद्र ग्रह से संबंधित चमकदार प्रमाणित प्राकृतिक मोती।','Pearl','Moon','Cancer',5.50,4800.00,10,1,'/uploads/public/cert-sample.svg','[\"/images/gem-2.jpg\"]',1,1,'south-sea-pearl-moti','2026-12-08 13:47:23.196'),
(3,'Zambian Emerald (Panna)','जाम्बियन पन्ना (एमराल्ड)','Rich green lab-tested Emerald associated with Budha (Mercury).','बुध ग्रह से संबंधित लैब-परीक्षित हरा पन्ना।','Emerald','Mercury','Gemini',3.75,14900.00,5,1,'/uploads/public/cert-sample.svg','[\"/images/gem-3.jpg\"]',1,1,'zambian-emerald-panna','2026-12-08 13:47:23.200'),
(4,'Ceylon Yellow Sapphire (Pukhraj)','सीलोनी पुखराज (येलो सफायर)','Untreated Ceylon Yellow Sapphire associated with Guru (Jupiter).','बृहस्पति ग्रह से संबंधित अनट्रीटेड सीलोनी पुखराज।','Yellow Sapphire','Jupiter','Sagittarius',4.50,18500.00,4,1,'/uploads/public/cert-sample.svg','[\"/images/gem-4.jpg\"]',1,1,'ceylon-yellow-sapphire-pukhraj','2026-12-08 13:47:23.204'),
(5,'Nepali 5 Mukhi Rudraksha Mala','नेपाली ५ मुखी रुद्राक्ष माला','Authentic 108+1 bead Nepali 5 Mukhi Rudraksha mala for daily meditation.','दैनिक जप और ध्यान के लिए प्रामाणिक 108+1 मनकों की नेपाली ५ मुखी रुद्राक्ष माला।','Rudraksha','Jupiter','All',NULL,1800.00,25,1,'/uploads/public/cert-sample.svg','[\"/images/gem-5.jpg\"]',0,1,'nepali-5-mukhi-rudraksha','2026-12-08 13:47:23.208'),
(6,'Hand-Engraved Copper Shri Yantra','ताम्र श्री यंत्र','Traditional geometric Shri Yantra crafted in pure copper for altar placement.','पूजा स्थान हेतु शुद्ध तांबे में निर्मित पारंपरिक श्री यंत्र।','Yantra','Venus','Taurus',NULL,2200.00,15,0,NULL,'[\"/images/gem-6.jpg\"]',0,1,'shri-yantra-copper-energized','2026-12-08 13:47:23.211'),
(7,'Italian Red Coral (Moonga)','इटालियन लाल मूंगा','Certified natural Red Coral associated with Mangala (Mars).','मंगल ग्रह से संबंधित प्रमाणित प्राकृतिक लाल मूंगा।','Others','Mars','Aries',6.00,6400.00,8,1,'/uploads/public/cert-sample.svg','[\"/images/gem-7.jpg\"]',0,1,'red-coral-moonga-italian','2026-12-08 13:47:23.214'),
(8,'Ceylon Hessonite (Gomed)','सीलोनी गोमेद','Honey-toned lab-certified Hessonite associated with Rahu.','राहु ग्रह से संबंधित लैब-प्रमाणित सीलोनी गोमेद।','Others','Rahu','Aquarius',5.20,5900.00,7,1,'/uploads/public/cert-sample.svg','[\"/images/gem-8.jpg\"]',0,1,'gomed-hessonite-ceylon','2026-12-08 13:47:23.217');
ALTER TABLE `Product` ENABLE KEYS;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;
DROP TABLE IF EXISTS `Setting`;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8mb4;
CREATE TABLE `Setting` (
  `key` varchar(191) NOT NULL,
  `valueEn` text DEFAULT NULL,
  `valueHi` text DEFAULT NULL,
  `value` text DEFAULT NULL,
  PRIMARY KEY (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
SET character_set_client = @saved_cs_client;

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `Setting` WRITE;
ALTER TABLE `Setting` DISABLE KEYS;
INSERT INTO `Setting` VALUES
('about_lineage','Three generations of Sanskrit scholars and Jyotishacharyas trained in Varanasi.','वाराणसी में प्रशिक्षित संस्कृत विद्वानों और ज्योतिषाचार्यों की तीन पीढ़ियों की परंपरा।',NULL),
('about_mission','Dharmo Rakshati Rakshitah • Knowledge • Service • Solution. Connect with Dharma, Jyotish, and Spirituality today.','|| धर्मो रक्षति रक्षितः || ज्ञान • सेवा • समाधान। धर्म, ज्योतिष एवं अध्यात्म से जुड़ने के लिए आज ही संपर्क करें।',NULL),
('about_story','Led by Director Acharya Rajkumar Gaur in Aligarh (UP), Shiv Astro Group — The Astrologer Department Of Aryavart offers authentic Vedic Kundli, Dosha Nivaran, Sanskar, Katha, and spiritual guidance.','अलीगढ़ (उत्तर प्रदेश) में निदेशक आचार्य राजकुमार गौड़ के मार्गदर्शन में शिव एस्ट्रो ग्रुप (द एस्ट्रोलॉजर डिपार्टमेंट ऑफ आर्यावर्त) प्रामाणिक वैदिक कुंडली, दोष निवारण, संस्कार, कथा एवं आध्यात्मिक सेवाएँ प्रदान करता है।',NULL),
('address','Nagla Brahman, Amrauli Barauli Road, Aligarh - 202122 (Uttar Pradesh)','नगला ब्राह्मण, अमरौली बरौली रोड़, अलीगढ़ - 202122 (उत्तर प्रदेश)',NULL),
('call_number',NULL,NULL,'+919027120851'),
('email',NULL,NULL,'rajkumargaurshastri5@gmail.com'),
('hero_headline','Not Just Astrology... The Right Guidance Too.','ज्योतिष ही नहीं... सही मार्गदर्शन भी।',NULL),
('hero_subline','Shiv Astro Group (The Astrologer Department Of Aryavart) — Director: Acharya Rajkumar Gaur. Specialists in Marriage, Mool Graha Shanti, Kaalsarp & Pitra Dosha.','शिव एस्ट्रो ग्रुप (द एस्ट्रोलॉजर डिपार्टमेंट ऑफ आर्यावर्त) — निदेशक: आचार्य राजकुमार गौड़। विवाह, मूल ग्रह शांति, कालसर्प दोष निवारण, पितृ दोष शांति एवं समस्त धार्मिक अनुष्ठानों के विशेषज्ञ।',NULL),
('hero_video_url',NULL,NULL,'/assets/hero-video.mp4'),
('hours','Mon – Sat: 9:30 AM – 7:30 PM IST','सोमवार – शनिवार: प्रातः 9:30 – सायं 7:30',NULL),
('logo_en_url',NULL,NULL,'/assets/logo-en.png'),
('logo_hi_url',NULL,NULL,'/assets/logo-hi.png'),
('map_link',NULL,NULL,'https://maps.google.com/?q=Aligarh,Uttar+Pradesh+202122'),
('policy_disclaimer','Astrology is guidance, not a guarantee, and not a substitute for medical, legal or financial advice.','ज्योतिष केवल मार्गदर्शन है, कोई गारंटी नहीं, और यह चिकित्सा, कानूनी या वित्तीय सलाह का विकल्प नहीं है।',NULL),
('policy_privacy','We respect your privacy under India’s Digital Personal Data Protection (DPDP) Act. Your name, mobile number, and birth details are used solely to prepare your astrological chart and contact you regarding your consultation. We never sell or share your personal data with third parties.','हम भारत के डिजिटल व्यक्तिगत डेटा संरक्षण (DPDP) अधिनियम के तहत आपकी गोपनीयता का सम्मान करते हैं। आपका नाम, मोबाइल नंबर और जन्म विवरण केवल आपकी कुंडली तैयार करने और परामर्श हेतु संपर्क करने के लिए उपयोग किए जाते हैं।',NULL),
('policy_refund','Digital book PDFs are non-refundable once the download link is issued. Physical books and certified gemstones may be exchanged within 7 days if damaged in transit.','डाउनलोड लिंक जारी होने के बाद डिजिटल पुस्तक पीडीएफ पर रिफंड लागू नहीं होता। भौतिक पुस्तकें या प्रमाणित रत्न मार्ग में क्षतिग्रस्त होने पर 7 दिनों के भीतर बदले जा सकते हैं।',NULL),
('policy_terms','All consultations, books, and spiritual items offered on ShivAstro are for traditional cultural and spiritual guidance. Astrology is guidance, not a guarantee, and not a substitute for medical, legal, or financial advice.','शिव एस्ट्रो पर उपलब्ध सभी परामर्श, पुस्तकें और आध्यात्मिक सामग्री पारंपरिक और आध्यात्मिक मार्गदर्शन के लिए हैं। ज्योतिष केवल मार्गदर्शन है, कोई गारंटी नहीं, और यह चिकित्सा, कानूनी या वित्तीय सलाह का विकल्प नहीं है।',NULL),
('secondary_phone',NULL,NULL,'+919456017613'),
('social_facebook',NULL,NULL,'https://facebook.com'),
('social_instagram',NULL,NULL,'https://instagram.com'),
('social_twitter',NULL,NULL,'https://x.com/AcharyaRajkumarGaur'),
('social_youtube',NULL,NULL,'https://youtube.com'),
('trust_consultations','Consultations Guided','परामर्श पूर्ण','18,500+'),
('trust_gems','Certified Gemstones','प्रमाणित रत्न','100% Lab'),
('trust_languages','Languages Spoken','हिंदी एवं अंग्रेजी','Hindi & English'),
('trust_years','Years of Lineage','वर्षों की परंपरा','25+'),
('upi_id',NULL,NULL,'shivastro@upi'),
('upi_qr_url',NULL,NULL,'/uploads/public/upi-qr-sample.svg'),
('website_url',NULL,NULL,'https://www.myshivastrogruop.in'),
('whatsapp_number',NULL,NULL,'919027120851');
ALTER TABLE `Setting` ENABLE KEYS;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;
DROP TABLE IF EXISTS `Testimonial`;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8mb4;
CREATE TABLE `Testimonial` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(191) NOT NULL,
  `city` varchar(191) DEFAULT NULL,
  `textEn` text NOT NULL,
  `textHi` text DEFAULT NULL,
  `rating` int(11) NOT NULL DEFAULT 5,
  `photoUrl` varchar(191) DEFAULT NULL,
  `featured` tinyint(1) NOT NULL DEFAULT 0,
  `active` tinyint(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
SET character_set_client = @saved_cs_client;

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `Testimonial` WRITE;
ALTER TABLE `Testimonial` DISABLE KEYS;
INSERT INTO `Testimonial` VALUES
(1,'Ananya Verma','Lucknow','Acharya ji explained my Kundli with such patience and zero fear-mongering. Truly grounding guidance.','आचार्य जी ने मेरी कुंडली को बहुत धैर्य और बिना किसी डर के समझाया। अत्यंत शांत और सटीक मार्गदर्शन।',5,NULL,1,1),
(2,'Rajesh Kulkarni','Pune','Ordered the Nakshatra book and consulted Dr. Meenakshi for home Vastu. Very authentic and transparent.','नक्षत्र पुस्तक मंगवाई और गृह वास्तु के लिए डॉ. मीनाक्षी से परामर्श लिया। अत्यंत प्रामाणिक अनुभव।',5,NULL,1,1),
(3,'Priya Sharma','Jaipur','Quick WhatsApp follow-up and clear explanation of our daughter’s chart. Grateful to the ShivAstro team.','व्हाट्सएप पर त्वरित संपर्क और बहुत ही स्पष्ट कुंडली विश्लेषण। शिव एस्ट्रो टीम का आभार।',5,NULL,1,1),
(4,'Vikramaditya Nair','Bengaluru','Certified Yellow Sapphire came with a proper lab certificate and clear wearing instructions.','प्रमाणित पुखराज सही लैब सर्टिफिकेट और स्पष्ट धारण विधि के साथ प्राप्त हुआ।',5,NULL,1,1);
ALTER TABLE `Testimonial` ENABLE KEYS;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;
SET TIME_ZONE=@OLD_TIME_ZONE;

SET SQL_MODE=@OLD_SQL_MODE;
SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS;
SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS;
SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT;
SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS;
SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION;
/*M!100616 SET NOTE_VERBOSITY=@OLD_NOTE_VERBOSITY */;

