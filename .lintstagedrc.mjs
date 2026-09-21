// lint-staged config - only process files in src/ directory
const config = {
  "src/**/*.{js,jsx,ts,tsx}": (files) => {
    // Exclude auto-generated API files and pre-commit script
    const filtered = files.filter((f) => !f.includes("src/api/") && !f.includes("src\\api\\"));
    if (filtered.length === 0) return [];
    return [
      `eslint --fix --max-warnings=50 --no-warn-ignored ${filtered.join(" ")}`,
      `prettier --write ${filtered.join(" ")}`,
    ];
  },
  "src/**/*.{json,md,css,scss,yml,yaml}": ["prettier --write"],
};

export default config;
