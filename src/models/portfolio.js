const crypto = require('crypto')
const db = require('../db/database')

const findAll = () => db.portfolios

const findById = (id) => db.portfolios.find((p) => p.id === id)

const findByTheme = (theme) => db.portfolios.filter((p) => p.themes.includes(theme))

const create = ({ title, description = '', themes = [], userId }) => {
    const portfolio = {
        id: crypto.randomUUID(),
        title,
        description,
        themes: [...themes],
        userId,
        createdAt: new Date().toLocaleDateString('en-GB'),
    }
    db.portfolios.push(portfolio)
    return portfolio
}

const remove = (id) => {
    const index = db.portfolios.findIndex((p) => p.id === id)
    if (index === -1) return false
    db.portfolios.splice(index, 1)
    return true
}

module.exports = { findAll, findById, findByTheme, create, remove }
