-- One-time local migration. Stop the backend before running this script.
-- Deliberately fail if the destination already exists; never overwrite its data.
-- The original database is retained unchanged as a backup.
CREATE DATABASE `Nxt-Gen` CHARACTER SET utf8mb4;
CREATE TABLE `Nxt-Gen`.enquiries LIKE fusion_innovation.enquiries;
CREATE TABLE `Nxt-Gen`.admin_users LIKE fusion_innovation.admin_users;
START TRANSACTION;
INSERT INTO `Nxt-Gen`.enquiries (id, name, email, service, message, created_at)
SELECT id, name, email, service, message, created_at FROM fusion_innovation.enquiries;
INSERT INTO `Nxt-Gen`.admin_users (id, username, password_hash)
SELECT id, username, password_hash FROM fusion_innovation.admin_users;
COMMIT;
