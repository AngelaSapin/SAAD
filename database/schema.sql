-- ============================================================
-- SPIST Website — MySQL Database Schema
-- Run this in phpMyAdmin after selecting your database.
-- On Hostinger: select u428213819_spistwebsite first.
-- On XAMPP: select spist_website first.
-- ============================================================

-- NOTE: Do NOT include CREATE DATABASE or USE statements.
-- Select the correct database in phpMyAdmin before importing.

-- ============================================================
-- 1. USERS (admin accounts)
-- ============================================================
CREATE TABLE IF NOT EXISTS `users` (
    `id`        INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `full_name` VARCHAR(255)   NOT NULL,
    `email`     VARCHAR(255)   NOT NULL UNIQUE,
    `password`  VARCHAR(255)   NOT NULL,
    `role`      ENUM('admin','user') NOT NULL DEFAULT 'user',
    `created_at` DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_email` (`email`)
) ENGINE=InnoDB;

-- ============================================================
-- 2. NEWS ARTICLES
-- ============================================================
CREATE TABLE IF NOT EXISTS `news` (
    `id`        INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `title`     VARCHAR(500)   NOT NULL,
    `summary`   TEXT           NULL,
    `author`    VARCHAR(255)   NOT NULL DEFAULT '',
    `date`      DATE           NOT NULL,
    `category`  VARCHAR(100)   NOT NULL DEFAULT 'General',
    `campus`    VARCHAR(50)    NOT NULL DEFAULT 'both',
    `image`     VARCHAR(500)   NULL DEFAULT '',
    `content`   LONGTEXT       NULL,
    `featured`  TINYINT(1)     NOT NULL DEFAULT 0,
    `published` TINYINT(1)     NOT NULL DEFAULT 1,
    INDEX `idx_date` (`date`),
    INDEX `idx_campus` (`campus`),
    INDEX `idx_published` (`published`)
) ENGINE=InnoDB;

-- ============================================================
-- 3. EVENTS
-- ============================================================
CREATE TABLE IF NOT EXISTS `events` (
    `id`          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `title`       VARCHAR(500)   NOT NULL,
    `date`        DATE           NOT NULL,
    `type`        VARCHAR(50)    NOT NULL DEFAULT 'school',
    `description` TEXT           NULL,
    `location`    VARCHAR(500)   NULL DEFAULT '',
    INDEX `idx_date` (`date`),
    INDEX `idx_type` (`type`)
) ENGINE=InnoDB;

-- ============================================================
-- 4. GALLERY — Albums
-- ============================================================
CREATE TABLE IF NOT EXISTS `gallery_albums` (
    `id`          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `name`        VARCHAR(500)   NOT NULL,
    `description` TEXT           NULL,
    `cover_image` VARCHAR(500)   NULL DEFAULT '',
    `campus`      VARCHAR(50)    NOT NULL DEFAULT 'both',
    `created_at`  DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_campus` (`campus`)
) ENGINE=InnoDB;

-- ============================================================
-- 5. GALLERY — Images  (FK → gallery_albums)
-- ============================================================
CREATE TABLE IF NOT EXISTS `gallery_images` (
    `id`          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `album_id`    INT UNSIGNED   NOT NULL,
    `url`         VARCHAR(500)   NOT NULL,
    `title`       VARCHAR(500)   NULL DEFAULT '',
    `description` TEXT           NULL,
    `uploaded_at` DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_album` (`album_id`),
    CONSTRAINT `fk_image_album`
        FOREIGN KEY (`album_id`) REFERENCES `gallery_albums`(`id`)
        ON DELETE CASCADE
) ENGINE=InnoDB;

-- ============================================================
-- 6. SUBSCRIBERS  (chatbot users — website & Messenger)
-- ============================================================
CREATE TABLE IF NOT EXISTS `subscribers` (
    `id`              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `name`            VARCHAR(255)  NOT NULL DEFAULT 'Website Visitor',
    `source`          ENUM('website','messenger') NOT NULL DEFAULT 'website',
    `identifier`      VARCHAR(255)  NOT NULL UNIQUE,
    `subscribed_date` DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `last_active`     DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `total_messages`  INT UNSIGNED  NOT NULL DEFAULT 0,
    `status`          ENUM('active','inactive') NOT NULL DEFAULT 'active',
    INDEX `idx_source` (`source`),
    INDEX `idx_status` (`status`),
    INDEX `idx_identifier` (`identifier`)
) ENGINE=InnoDB;

-- ============================================================
-- 7. BROADCASTS
-- ============================================================
CREATE TABLE IF NOT EXISTS `broadcasts` (
    `id`               INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `title`            VARCHAR(500)   NOT NULL,
    `message`          TEXT           NOT NULL,
    `target`           ENUM('all','messenger','website') NOT NULL DEFAULT 'all',
    `status`           ENUM('draft','sent') NOT NULL DEFAULT 'draft',
    `created_at`       DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `sent_at`          DATETIME       NULL,
    `recipients_count` INT UNSIGNED   NOT NULL DEFAULT 0,
    `delivered_count`  INT UNSIGNED   NOT NULL DEFAULT 0,
    `created_by`       VARCHAR(255)   NOT NULL DEFAULT 'Admin',
    INDEX `idx_status` (`status`)
) ENGINE=InnoDB;

-- ============================================================
-- 8. ANNOUNCEMENTS  (website banners — separate from broadcasts)
-- ============================================================
CREATE TABLE IF NOT EXISTS `announcements` (
    `id`          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `title`       VARCHAR(500)   NOT NULL,
    `message`     TEXT           NOT NULL,
    `type`        VARCHAR(50)    NOT NULL DEFAULT 'info',
    `link`        VARCHAR(500)   NULL DEFAULT '',
    `active`      TINYINT(1)     NOT NULL DEFAULT 1,
    `priority`    INT            NOT NULL DEFAULT 0,
    `created_at`  DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `expires_at`  DATETIME       NULL,
    `starts_at`   DATETIME       NULL
) ENGINE=InnoDB;

-- ============================================================
-- 9. CHATBOT RESPONSES  (knowledge base)
-- ============================================================
CREATE TABLE IF NOT EXISTS `chatbot_responses` (
    `id`        INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `category`  VARCHAR(100)   NOT NULL,
    `keywords`  JSON           NOT NULL,
    `title`     VARCHAR(500)   NOT NULL,
    `response`  LONGTEXT       NOT NULL,
    `active`    TINYINT(1)     NOT NULL DEFAULT 1,
    `priority`  INT            NOT NULL DEFAULT 1,
    INDEX `idx_category` (`category`),
    INDEX `idx_active` (`active`)
) ENGINE=InnoDB;

-- ============================================================
-- 10. CHATBOT SETTINGS  (key-value pairs)
-- ============================================================
CREATE TABLE IF NOT EXISTS `chatbot_settings` (
    `setting_key`   VARCHAR(100) PRIMARY KEY,
    `setting_value` TEXT NOT NULL
) ENGINE=InnoDB;

-- ============================================================
-- 11. ANALYTICS — Page Views
-- ============================================================
CREATE TABLE IF NOT EXISTS `analytics_pageviews` (
    `id`         BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `page`       VARCHAR(500)   NOT NULL,
    `visitor_id` VARCHAR(100)   NOT NULL,
    `date`       DATE           NOT NULL,
    `timestamp`  DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `referrer`   VARCHAR(1000)  NULL DEFAULT '',
    INDEX `idx_date` (`date`),
    INDEX `idx_visitor` (`visitor_id`),
    INDEX `idx_page_date` (`page`(100), `date`)
) ENGINE=InnoDB;

-- ============================================================
-- 12. ANALYTICS — Visitors
-- ============================================================
CREATE TABLE IF NOT EXISTS `analytics_visitors` (
    `id`          VARCHAR(100) PRIMARY KEY,
    `first_visit` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `last_visit`  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `visits`      INT UNSIGNED NOT NULL DEFAULT 1,
    `user_agent`  TEXT NULL
) ENGINE=InnoDB;

-- ============================================================
-- 13. ANALYTICS — Chatbot Queries
-- ============================================================
CREATE TABLE IF NOT EXISTS `analytics_chatbot_queries` (
    `id`        BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `query`     TEXT NOT NULL,
    `date`      DATE NOT NULL,
    `timestamp` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_date` (`date`)
) ENGINE=InnoDB;

-- ============================================================
-- 14. ANALYTICS — Events (time_on_page etc.)
-- ============================================================
CREATE TABLE IF NOT EXISTS `analytics_events` (
    `id`        BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `event`     VARCHAR(100) NOT NULL,
    `data`      JSON NULL,
    `date`      DATE NOT NULL,
    `timestamp` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_date` (`date`),
    INDEX `idx_event` (`event`)
) ENGINE=InnoDB;

-- ============================================================
-- 15. SITE SETTINGS  (section → key-value, stored as JSON per section)
-- ============================================================
CREATE TABLE IF NOT EXISTS `site_settings` (
    `section`      VARCHAR(50)  PRIMARY KEY,
    `data`         JSON         NOT NULL,
    `last_updated` DATETIME     NULL,
    `updated_by`   VARCHAR(255) NULL
) ENGINE=InnoDB;

-- ============================================================
-- 16. SUPPORT TICKETS
-- ============================================================
CREATE TABLE IF NOT EXISTS `support_tickets` (
    `id`            BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `ticket_number` VARCHAR(30)  NOT NULL UNIQUE,
    `source`        ENUM('website','messenger') NOT NULL DEFAULT 'website',
    `sender_id`     VARCHAR(255) NOT NULL,
    `sender_name`   VARCHAR(255) NOT NULL DEFAULT 'Visitor',
    `subject`       VARCHAR(255) NOT NULL DEFAULT 'Live Support Request',
    `status`        ENUM('open','active','resolved','closed') NOT NULL DEFAULT 'open',
    `priority`      ENUM('low','normal','high','urgent') NOT NULL DEFAULT 'normal',
    `created_at`    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_sender`  (`sender_id`),
    INDEX `idx_status`  (`status`),
    INDEX `idx_created` (`created_at`)
) ENGINE=InnoDB;

-- ============================================================
-- 17. TICKET MESSAGES
-- ============================================================
CREATE TABLE IF NOT EXISTS `ticket_messages` (
    `id`          BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `ticket_id`   BIGINT UNSIGNED NOT NULL,
    `sender_type` ENUM('user','admin','system') NOT NULL DEFAULT 'user',
    `sender_name` VARCHAR(255) NOT NULL DEFAULT '',
    `message`     TEXT NOT NULL,
    `created_at`  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_ticket`  (`ticket_id`),
    INDEX `idx_created` (`created_at`),
    CONSTRAINT `fk_ticket_messages_ticket`
        FOREIGN KEY (`ticket_id`) REFERENCES `support_tickets`(`id`)
        ON DELETE CASCADE
) ENGINE=InnoDB;
