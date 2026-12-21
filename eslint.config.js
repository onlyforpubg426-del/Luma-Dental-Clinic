import hooks from "eslint-plugin-react-hooks";
export default [
  {
    files: ["src/**/*.{jsx,js}", "scripts/*.js", "tests/*.{js,jsx}"],
    ignores: ["src/components/react-bits/**"],
    languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
    plugins: { "react-hooks": hooks },
    rules: {
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "error",
      "no-dupe-keys": "error",
      "no-unreachable": "error",
      "no-const-assign": "error",
    },
  },
];
