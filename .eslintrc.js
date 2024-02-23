module.exports = {
  "env": {
    "browser": true,
    "commonjs": true,
    "es2021": true,
    "node": true,
    "jest/globals": true  // Add this line to recognize Jest globals
  },
  "extends": ["eslint:recommended", "plugin:jest/recommended"], // Add Jest plugin
  "overrides": [
    {
      "env": {
        "node": true
      },
      "files": [
        ".eslintrc.{js,cjs}"
      ],
      "parserOptions": {
        "sourceType": "script"
      }
    }
  ],
  "parserOptions": {
    "ecmaVersion": "latest"
  },
  "plugins": ["jest"], // Add Jest plugin
  "rules": {
    "no-console": "error"
  }
}
