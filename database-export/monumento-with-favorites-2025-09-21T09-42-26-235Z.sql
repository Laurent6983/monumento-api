-- Export de la base de données Monumento avec table Favorite
-- Généré le: 2025-09-21T09:42:26.250Z
-- Base de données: monumento
-- Configuration: localhost:8889

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";

-- Création de la base de données
CREATE DATABASE IF NOT EXISTS `monumento`;
USE `monumento`;

-- Table: users
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
    `id` int NOT NULL AUTO_INCREMENT,
    `username` varchar(255) NOT NULL,
    `email` varchar(255) NOT NULL,
    `createdAt` datetime NOT NULL,
    `updatedAt` datetime NOT NULL,
    PRIMARY KEY (`id`),
    UNIQUE KEY `username` (`username`),
    UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `users` (`id`, `username`, `email`, `createdAt`, `updatedAt`) VALUES
(1, 'admin', 'admin@example.com', '2024-01-01T00:00:00.000Z', '2024-01-01T00:00:00.000Z'),
(2, 'user1', 'user1@example.com', '2024-01-02T00:00:00.000Z', '2024-01-02T00:00:00.000Z');

-- Table: monuments
DROP TABLE IF EXISTS `monuments`;
CREATE TABLE `monuments` (
    `id` int NOT NULL AUTO_INCREMENT,
    `title` varchar(255) NOT NULL,
    `country` varchar(255) NOT NULL,
    `city` varchar(255) NOT NULL,
    `buildYear` int NOT NULL,
    `picture` varchar(255) DEFAULT NULL,
    `description` text,
    `createdAt` datetime NOT NULL,
    `updatedAt` datetime NOT NULL,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `monuments` (`id`, `title`, `country`, `city`, `buildYear`, `picture`, `description`, `createdAt`, `updatedAt`) VALUES
(1, 'Tour Eiffel', 'France', 'Paris', 1889, 'tour_eiffel.jpg', 'La Tour Eiffel est une tour de fer puddlé de 330 m de hauteur', '2024-01-01T00:00:00.000Z', '2024-01-01T00:00:00.000Z'),
(2, 'Statue de la Liberté', 'États-Unis', 'New York', 1886, 'statue_liberte.jpg', 'La Statue de la Liberté est un monument situé à New York', '2024-01-02T00:00:00.000Z', '2024-01-02T00:00:00.000Z');

-- Table: anecdotes
DROP TABLE IF EXISTS `anecdotes`;
CREATE TABLE `anecdotes` (
    `id` int NOT NULL AUTO_INCREMENT,
    `title` varchar(255) NOT NULL,
    `content` text NOT NULL,
    `monument_id` int NOT NULL,
    `createdAt` datetime NOT NULL,
    `updatedAt` datetime NOT NULL,
    PRIMARY KEY (`id`),
    KEY `monument_id` (`monument_id`),
    CONSTRAINT `anecdotes_ibfk_1` FOREIGN KEY (`monument_id`) REFERENCES `monuments` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `anecdotes` (`id`, `title`, `content`, `monument_id`, `createdAt`, `updatedAt`) VALUES
(1, 'Construction de la Tour Eiffel', 'La Tour Eiffel a été construite pour l''Exposition universelle de 1889', 1, '2024-01-01T00:00:00.000Z', '2024-01-01T00:00:00.000Z'),
(2, 'Cadeau de la France', 'La Statue de la Liberté a été offerte par la France aux États-Unis', 2, '2024-01-02T00:00:00.000Z', '2024-01-02T00:00:00.000Z');

-- Table: favorites
DROP TABLE IF EXISTS `favorites`;
CREATE TABLE `favorites` (
    `id` int NOT NULL AUTO_INCREMENT,
    `userId` int NOT NULL,
    `monumentId` int NOT NULL,
    `createdAt` datetime NOT NULL,
    `updatedAt` datetime NOT NULL,
    PRIMARY KEY (`id`),
    UNIQUE KEY `unique_user_monument_favorite` (`userId`, `monumentId`),
    KEY `monumentId` (`monumentId`),
    CONSTRAINT `favorites_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE,
    CONSTRAINT `favorites_ibfk_2` FOREIGN KEY (`monumentId`) REFERENCES `monuments` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `favorites` (`id`, `userId`, `monumentId`, `createdAt`, `updatedAt`) VALUES
(1, 1, 1, '2024-01-01T00:00:00.000Z', '2024-01-01T00:00:00.000Z'),
(2, 1, 2, '2024-01-02T00:00:00.000Z', '2024-01-02T00:00:00.000Z'),
(3, 2, 1, '2024-01-03T00:00:00.000Z', '2024-01-03T00:00:00.000Z');

COMMIT;
