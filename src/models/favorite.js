module.exports = (sequelize, DataTypes) => {
    return sequelize.define('Favorite', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        userId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'User',
                key: 'id'
            },
            validate: {
                notNull: { msg: "L'ID utilisateur est requis" },
                isInt: { msg: "L'ID utilisateur doit être un entier" }
            }
        },
        monumentId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'Monument',
                key: 'id'
            },
            validate: {
                notNull: { msg: "L'ID monument est requis" },
                isInt: { msg: "L'ID monument doit être un entier" }
            }
        }
    }, {
        timestamps: true,
        createdAt: 'created',
        updatedAt: 'updated',
        indexes: [
            {
                unique: true,
                fields: ['userId', 'monumentId'],
                name: 'unique_user_monument_favorite'
            }
        ]
    });
};
