import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

// ESLint's own no-unused-vars does not look inside JSX. This marks the names used in tags, such as <Icon /> and <motion.div>.
const jsxUsesVars = {
  meta: { type: 'problem', schema: [] },
  create: (context) => ({
    JSXOpeningElement(node) {
      let name = node.name
      const isTag = name.type === 'JSXIdentifier' && /^[a-z]/.test(name.name) // <div>, not a variable
      while (name.type === 'JSXMemberExpression') name = name.object
      if (!isTag && name.type === 'JSXIdentifier') context.sourceCode.markVariableAsUsed(name.name, node)
    },
  }),
}

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{js,jsx}'],
    plugins: { local: { rules: { 'jsx-uses-vars': jsxUsesVars } } },
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
      parserOptions: {
        ecmaVersion: 'latest',
        ecmaFeatures: { jsx: true },
        sourceType: 'module',
      },
    },
    rules: {
      'local/jsx-uses-vars': 'error',
      'no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z_]' }],
    },
  },
])
