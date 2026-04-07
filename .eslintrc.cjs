/* ESLint flat-merge: Vue SFC 内 <script setup> 的宏需在本 override 中声明 */
module.exports = {
  root: true,
  env: {
    node: true
  },
  extends: ['plugin:vue/vue3-essential', 'eslint:recommended'],
  parserOptions: {
    ecmaVersion: 2020,
    sourceType: 'module',
    parser: '@babel/eslint-parser',
    requireConfigFile: false
  },
  rules: {},
  overrides: [
    {
      files: ['**/*.vue'],
      parser: require.resolve('vue-eslint-parser'),
      parserOptions: {
        parser: '@babel/eslint-parser',
        requireConfigFile: false,
        ecmaVersion: 2020,
        sourceType: 'module'
      },
      env: {
        'vue/setup-compiler-macros': true
      },
      globals: {
        defineProps: 'readonly',
        defineEmits: 'readonly',
        defineExpose: 'readonly',
        withDefaults: 'readonly'
      }
    }
  ]
}
