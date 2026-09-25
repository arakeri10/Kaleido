const crypto = require('crypto')
const db = require('../db/database')

const UPDATABLE_FIELDS = ['title', 'description', 'themes']

const isNonEmptyString = (value) => typeof value === 'string' && value.trim() !== ''

const RULES = {
    title: [isNonEmptyString, '"title" must be a non-empty string'],
    description: [(value) => typeof value === 'string', '"description" must be a string'],
    themes: [(value) => Array.isArray(value) && value.every(isNonEmptyString), '"themes" must be an array of non-empty strings'],
    userId: [isNonEmptyString, '"userId" must be a non-empty string'],
}

// returns an error message, or null when the data is valid
// partial = true for an update: only UPDATABLE_FIELDS, at least one of them
const validate = (data, { partial = false } = {}) => {
    const fields = Object.keys(data)
    if (partial) {
        if (fields.length === 0) return 'nothing to update'
        const unknown = fields.find((f) => !UPDATABLE_FIELDS.includes(f))
        if (unknown) return `"${unknown}" cannot be updated, only ${UPDATABLE_FIELDS.join(', ')}`
    } else {
        if (data.title === undefined || data.userId === undefined) return '"title" and "userId" are required'
    }
    for (const [field, [isValid, message]] of Object.entries(RULES)) {
        if (data[field] !== undefined && !isValid(data[field])) return message
    }
    return null
}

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

const update = (portfolio, updates) => {
    for (const field of UPDATABLE_FIELDS) {
        if (updates[field] !== undefined) portfolio[field] = field === 'themes' ? [...updates.themes] : updates[field]
    }
    return portfolio
}

const remove = (portfolio) => {
    db.portfolios.splice(db.portfolios.indexOf(portfolio), 1)
}

const addTheme = (portfolio, theme) => {
    if (!portfolio.themes.includes(theme)) portfolio.themes.push(theme)
    return portfolio
}

const removeTheme = (portfolio, theme) => {
    portfolio.themes = portfolio.themes.filter((t) => t !== theme)
    return portfolio
}

module.exports = { validate, findAll, findById, findByTheme, create, update, remove, addTheme, removeTheme }
