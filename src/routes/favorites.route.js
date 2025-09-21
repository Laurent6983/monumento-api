const express = require('express');
const router = express.Router();
const { UserModel, MonumentModel, FavoriteModel } = require('../db/sequelize-new');
const { Op } = require('sequelize');

// Middleware d'authentification (à adapter selon votre système d'auth)
const authenticateToken = (req, res, next) => {
    // TODO: Implémenter l'authentification JWT
    // Pour l'instant, on suppose que l'userId est passé dans le header
    const userId = req.headers['user-id'];
    if (!userId) {
        return res.status(401).json({ error: 'Token d\'authentification requis' });
    }
    req.userId = userId;
    next();
};

// GET /favorites - Récupérer tous les favoris d'un utilisateur
router.get('/', authenticateToken, async (req, res) => {
    try {
        const userId = req.userId;

        const favorites = await FavoriteModel.findAll({
            where: { userId },
            include: [
                {
                    model: MonumentModel,
                    as: 'monument',
                    attributes: ['id', 'title', 'country', 'city', 'buildYear', 'picture', 'description']
                }
            ],
            order: [['created', 'DESC']]
        });

        res.json({
            success: true,
            message: 'Favoris récupérés avec succès',
            data: favorites
        });
    } catch (error) {
        console.error('Erreur lors de la récupération des favoris:', error);
        res.status(500).json({
            error: 'Erreur serveur lors de la récupération des favoris'
        });
    }
});

// POST /favorites - Ajouter un monument aux favoris
router.post('/', authenticateToken, async (req, res) => {
    try {
        const userId = req.userId;
        const { monumentId } = req.body;

        if (!monumentId) {
            return res.status(400).json({
                error: 'L\'ID du monument est requis'
            });
        }

        // Vérifier que le monument existe
        const monument = await MonumentModel.findByPk(monumentId);
        if (!monument) {
            return res.status(404).json({
                error: 'Monument non trouvé'
            });
        }

        // Vérifier que l'utilisateur existe
        const user = await UserModel.findByPk(userId);
        if (!user) {
            return res.status(404).json({
                error: 'Utilisateur non trouvé'
            });
        }

        // Vérifier si le favori existe déjà
        const existingFavorite = await FavoriteModel.findOne({
            where: {
                userId,
                monumentId
            }
        });

        if (existingFavorite) {
            return res.status(409).json({
                error: 'Ce monument est déjà dans les favoris'
            });
        }

        // Créer le favori
        const favorite = await FavoriteModel.create({
            userId,
            monumentId
        });

        // Récupérer le favori avec les détails du monument
        const favoriteWithMonument = await FavoriteModel.findByPk(favorite.id, {
            include: [
                {
                    model: MonumentModel,
                    as: 'monument',
                    attributes: ['id', 'title', 'country', 'city', 'buildYear', 'picture', 'description']
                }
            ]
        });

        res.status(201).json({
            success: true,
            message: 'Monument ajouté aux favoris avec succès',
            data: favoriteWithMonument
        });
    } catch (error) {
        console.error('Erreur lors de l\'ajout aux favoris:', error);
        res.status(500).json({
            error: 'Erreur serveur lors de l\'ajout aux favoris'
        });
    }
});

// DELETE /favorites/:monumentId - Retirer un monument des favoris
router.delete('/:monumentId', authenticateToken, async (req, res) => {
    try {
        const userId = req.userId;
        const { monumentId } = req.params;

        // Vérifier que le favori existe
        const favorite = await FavoriteModel.findOne({
            where: {
                userId,
                monumentId
            }
        });

        if (!favorite) {
            return res.status(404).json({
                error: 'Ce monument n\'est pas dans les favoris'
            });
        }

        // Supprimer le favori
        await favorite.destroy();

        res.json({
            success: true,
            message: 'Monument retiré des favoris avec succès'
        });
    } catch (error) {
        console.error('Erreur lors de la suppression des favoris:', error);
        res.status(500).json({
            error: 'Erreur serveur lors de la suppression des favoris'
        });
    }
});

// GET /favorites/check/:monumentId - Vérifier si un monument est en favoris
router.get('/check/:monumentId', authenticateToken, async (req, res) => {
    try {
        const userId = req.userId;
        const { monumentId } = req.params;

        const favorite = await FavoriteModel.findOne({
            where: {
                userId,
                monumentId
            }
        });

        res.json({
            success: true,
            isFavorite: !!favorite,
            data: favorite || null
        });
    } catch (error) {
        console.error('Erreur lors de la vérification des favoris:', error);
        res.status(500).json({
            error: 'Erreur serveur lors de la vérification des favoris'
        });
    }
});

module.exports = router;
