const express = require('express');
const router = express.Router();
const { UserModel, MonumentModel, FavoriteModel } = require('../db/sequelize-new');
const { handleError } = require('../../helper');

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

// POST /favorites/:monumentId - Ajouter un monument aux favoris
router.post('/:monumentId', authenticateToken, async (req, res) => {
    try {
        const userId = req.userId;
        const { monumentId } = req.params;

        // Vérifier que le monument existe
        const monument = await MonumentModel.findByPk(monumentId);
        if (!monument) {
            const message = `Le monument avec l'ID ${monumentId} n'existe pas`;
            return res.status(404).json({ message });
        }

        // Vérifier que l'utilisateur existe
        const user = await UserModel.findByPk(userId);
        if (!user) {
            const message = `L'utilisateur avec l'ID ${userId} n'existe pas`;
            return res.status(404).json({ message });
        }

        // Vérifier si le favori existe déjà
        const existingFavorite = await FavoriteModel.findOne({
            where: {
                userId,
                monumentId
            }
        });

        if (existingFavorite) {
            const message = `Le monument avec l'ID ${monumentId} est déjà dans les favoris`;
            return res.status(400).json({ message });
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
            message: 'Monument ajouté aux favoris avec succès',
            data: favoriteWithMonument
        });
    } catch (error) {
        const message = `Erreur lors de l'ajout du monument aux favoris`;
        handleError(res, error, message);
    }
});

// DELETE /favorites/:monumentId - Supprimer un monument des favoris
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
            const message = `Le monument avec l'ID ${monumentId} n'est pas dans les favoris`;
            return res.status(404).json({ message });
        }

        // Supprimer le favori
        await favorite.destroy();

        res.json({
            message: 'Monument retiré des favoris avec succès'
        });
    } catch (error) {
        const message = `Erreur lors de la suppression du monument des favoris`;
        handleError(res, error, message);
    }
});

// GET /favorites - Récupérer la liste des monuments favoris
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
            message: 'Liste des favoris récupérée avec succès',
            data: favorites
        });
    } catch (error) {
        const message = `Erreur lors de la récupération des favoris`;
        handleError(res, error, message);
    }
});

module.exports = router;
