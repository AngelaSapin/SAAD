<?php
/**
 * Migration: Create Support Tickets tables
 * Run once: http://localhost/spistwebsiteTest/database/migrate-tickets.php
 */

require_once __DIR__ . '/../api/db-connection.php';

try {
    $pdo = getDB();

    // ============================================================
    // 16. SUPPORT TICKETS
    // ============================================================
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS `support_tickets` (
            `id`            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            `ticket_number` VARCHAR(20)    NOT NULL UNIQUE,
            `source`        ENUM('website','messenger') NOT NULL DEFAULT 'website',
            `sender_id`     VARCHAR(255)   NOT NULL COMMENT 'session id or psid_xxx',
            `sender_name`   VARCHAR(255)   NOT NULL DEFAULT 'Website Visitor',
            `subject`       VARCHAR(500)   NOT NULL DEFAULT 'Live Support Request',
            `status`        ENUM('open','active','resolved','closed') NOT NULL DEFAULT 'open',
            `priority`      ENUM('low','normal','high','urgent') NOT NULL DEFAULT 'normal',
            `assigned_to`   INT UNSIGNED   NULL,
            `created_at`    DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP,
            `updated_at`    DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            `resolved_at`   DATETIME       NULL,
            INDEX `idx_status` (`status`),
            INDEX `idx_source` (`source`),
            INDEX `idx_sender` (`sender_id`),
            INDEX `idx_created` (`created_at`),
            INDEX `idx_ticket_number` (`ticket_number`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");

    // ============================================================
    // 17. TICKET MESSAGES
    // ============================================================
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS `ticket_messages` (
            `id`          BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            `ticket_id`   INT UNSIGNED    NOT NULL,
            `sender_type` ENUM('user','admin','system') NOT NULL DEFAULT 'user',
            `sender_name` VARCHAR(255)    NOT NULL DEFAULT '',
            `message`     TEXT            NOT NULL,
            `created_at`  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
            INDEX `idx_ticket` (`ticket_id`),
            INDEX `idx_created` (`created_at`),
            CONSTRAINT `fk_msg_ticket`
                FOREIGN KEY (`ticket_id`) REFERENCES `support_tickets`(`id`)
                ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");

    echo "<h2 style='color:green;'>✅ Support Tickets tables created successfully!</h2>";
    echo "<p>Tables created:</p><ul>";
    echo "<li><strong>support_tickets</strong> — Tracks each live support request</li>";
    echo "<li><strong>ticket_messages</strong> — Stores chat messages per ticket</li>";
    echo "</ul>";
    echo "<p><a href='../pages/chatbotintegration/dashboard.html'>← Back to Dashboard</a></p>";

} catch (PDOException $e) {
    echo "<h2 style='color:red;'>❌ Migration failed</h2>";
    echo "<pre>" . htmlspecialchars($e->getMessage()) . "</pre>";
}
