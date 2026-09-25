// shared test data (kept outside test/*.js so mocha does not load it as a test file)

const UNKNOWN_ID = '00000000-0000-0000-0000-000000000000'

const newPortfolio = {
    title: 'My portfolio',
    description: 'Description of the portfolio.',
    themes: ['minimal'],
    userId: '9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d',
}

module.exports = { UNKNOWN_ID, newPortfolio }
