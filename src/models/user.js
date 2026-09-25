const crypto = require('crypto')
const db = require('../db/database')

const REQUIRED_FIELDS = ['username', 'email', 'password']
const UPDATABLE_FIELDS = ['username', 'email', 'name', 'password']

const isNonEmptyString = (value) => typeof value === 'string' && value.trim() !== ''

// returns an error message, or null when the data is valid
// partial = true for an update: only UPDATABLE_FIELDS, at least one of them
const validate = (data, { partial = false } = {}) => {
    const fields = Object.keys(data)
    if (partial) {
        if (fields.length === 0) return 'nothing to update'
        const unknown = fields.find((f) => !UPDATABLE_FIELDS.includes(f))
        if (unknown) return `"${unknown}" cannot be updated, only ${UPDATABLE_FIELDS.join(', ')}`
        const invalid = fields.find((f) => !isNonEmptyString(data[f]))
        if (invalid) return `"${invalid}" must be a non-empty string`
    } else {
        if (!REQUIRED_FIELDS.every((f) => isNonEmptyString(data[f]))) return 'username, email and password are required'
        if (data.name !== undefined && typeof data.name !== 'string') return '"name" must be a string'
    }
    return null
}

const hashPassword = (password) => {
    const salt = crypto.randomBytes(16).toString('hex')
    const hash = crypto.scryptSync(password, salt, 64).toString('hex')
    return `${salt}:${hash}`
}

// never send the password back
const toPublic = ({ password, ...user }) => user

// db.users is read on every call (not kept in a variable) because the tests replace the array
const findAll = () => db.users

const findById = (id) => db.users.find((u) => u.id === id)

const isAlreadyUsed = ({ username, email }) =>
    db.users.some((u) => u.username === username || u.email === email)

const create = ({ username, email, name, password }) => {
    const user = {
        id: crypto.randomUUID(),
        username,
        email,
        name,
        password: hashPassword(password),
    }
    db.users.push(user)
    return user
}

const update = (user, { password, ...updates }) => {
    for (const field of UPDATABLE_FIELDS) {
        if (updates[field] !== undefined) user[field] = updates[field]
    }
    if (password !== undefined) user.password = hashPassword(password)
    return user
}

const remove = (user) => {
    db.users.splice(db.users.indexOf(user), 1)
}

module.exports = { validate, toPublic, findAll, findById, isAlreadyUsed, create, update, remove }
