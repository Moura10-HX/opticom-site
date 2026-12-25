-- Review only; apply to isolated MySQL/MariaDB database after version, dedicated loopback connection,
-- privileges, retention/backup and key management are approved.
CREATE TABLE IF NOT EXISTS portal_staff (
 id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin PRIMARY KEY,
 login_digest CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL UNIQUE,
 password_hash VARCHAR(255) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
 mfa_envelope JSON NOT NULL,last_totp_step BIGINT NOT NULL DEFAULT -1,
 role ENUM('finance','admin') NOT NULL,active BOOLEAN NOT NULL DEFAULT TRUE
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS portal_sessions (
 digest CHAR(64) CHARACTER SET ascii COLLATE ascii_bin PRIMARY KEY,
 staff_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
 created_at BIGINT NOT NULL,last_seen_at BIGINT NOT NULL,expires_at BIGINT NOT NULL,
 KEY session_expiry (expires_at), FOREIGN KEY(staff_id) REFERENCES portal_staff(id) ON DELETE CASCADE
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS portal_rates (
 bucket VARCHAR(140) CHARACTER SET ascii COLLATE ascii_bin PRIMARY KEY,expires_at BIGINT NOT NULL,
 attempts INT UNSIGNED NOT NULL,KEY rate_expiry(expires_at)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS portal_registrations (
 protocol CHAR(36) CHARACTER SET ascii COLLATE ascii_bin PRIMARY KEY,
 status ENUM('received','review','approved','rejected','abandoned') NOT NULL,
 created_at BIGINT NOT NULL,last_review_at BIGINT NOT NULL,transfer_at BIGINT NULL,
 hold_reason ENUM('legal_obligation','rights_claim') NULL,hold_review_at BIGINT NULL,
 version INT UNSIGNED NOT NULL DEFAULT 1,envelope JSON NOT NULL,
 KEY sort(created_at,protocol),KEY retention(status,last_review_at,transfer_at),
 CHECK ((hold_reason IS NULL AND hold_review_at IS NULL) OR (hold_reason IS NOT NULL AND hold_review_at IS NOT NULL)),
 CHECK (transfer_at IS NULL OR status='approved')
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS portal_outbox (
 protocol CHAR(36) CHARACTER SET ascii COLLATE ascii_bin PRIMARY KEY,attempts INT UNSIGNED NOT NULL DEFAULT 0,
 next_attempt_at BIGINT NOT NULL,lease CHAR(43) CHARACTER SET ascii COLLATE ascii_bin NULL,lease_until BIGINT NULL,sent_at BIGINT NULL,
 KEY outbox_due(sent_at,next_attempt_at,lease_until),
 FOREIGN KEY(protocol) REFERENCES portal_registrations(protocol) ON DELETE CASCADE
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS portal_audit (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,actor_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NULL,
 protocol CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NULL,event VARCHAR(32) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,at_ms BIGINT NOT NULL,
 KEY actor(actor_id,at_ms),KEY protocol(protocol,at_ms)
) ENGINE=InnoDB;

-- One-time activation: no raw invitation token or plaintext TOTP is stored.
CREATE TABLE IF NOT EXISTS portal_activations (
 id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin PRIMARY KEY,
 token_digest CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL UNIQUE,
 login_digest CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
 role ENUM('finance','admin') NOT NULL,
 expires_at BIGINT NOT NULL, claimed_at BIGINT NULL,
 enrollment_digest CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NULL UNIQUE,
 enrollment_expires_at BIGINT NULL, mfa_envelope JSON NULL, completed_at BIGINT NULL,
 KEY activation_expiry(expires_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS portal_migrations (version INT PRIMARY KEY, applied_at BIGINT NOT NULL) ENGINE=InnoDB;
INSERT IGNORE INTO portal_migrations(version,applied_at) VALUES(1,UNIX_TIMESTAMP(CURRENT_TIMESTAMP(3))*1000);
