import frontend from './frontend-fm/eslint.config'

export default [
    ...frontend, 
    {
        files: ['**/*.{ts, tsx}'],
        rules: {
            'no-unreachable': 'error',
            complexity: ['error', 15]
        }
    }
]