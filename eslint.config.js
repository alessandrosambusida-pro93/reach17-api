import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import globals from 'globals';
import { defineConfig, globalIgnores } from 'eslint/config';

export default defineConfig([
  // Ignoro i report dei test, perché sono file generati
  globalIgnores(['coverage/']),

  // Attivo le regole consigliate per trovare gli errori più comuni
  js.configs.recommended,

  {
    // Dichiaro le variabili globali di Node.js, come process e console
    languageOptions: {
      globals: globals.node,
    },
    rules: {
      // Pretendo === per evitare conversioni di tipo nascoste
      eqeqeq: 'error',
      // Uso const quando una variabile non cambia mai valore
      'prefer-const': 'error',
    },
  },

  // Lascio a Prettier lo stile, così i due strumenti non si contraddicono
  prettier,
]);
