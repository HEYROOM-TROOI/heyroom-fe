/* eslint-disable @typescript-eslint/no-require-imports */
const { execFileSync, execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const colors = {
  reset: "\x1b[0m",
  red: "\x1b[31m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
  cyan: "\x1b[36m",
};

function log(message) {
  console.log(message);
}

function run(command, options = {}) {
  try {
    execSync(command, { stdio: "inherit", ...options });
    return 0;
  } catch (error) {
    return error.status || 1;
  }
}

function runWithArgs(command, args, options = {}) {
  try {
    execFileSync(command, args, { stdio: "inherit", ...options });
    return 0;
  } catch (error) {
    return error.status || 1;
  }
}

function runEslintInBatches(files) {
  const eslintCli = path.join(process.cwd(), "node_modules", "eslint", "bin", "eslint.js");
  const batchSize = 50;

  for (let index = 0; index < files.length; index += batchSize) {
    const batch = files.slice(index, index + batchSize);
    const result = runWithArgs(process.execPath, [
      eslintCli,
      ...batch,
      "--max-warnings=50",
      "--no-warn-ignored",
    ]);

    if (result !== 0) return result;
  }

  return 0;
}

function runPrettierInBatches(files) {
  const prettierCli = path.join(process.cwd(), "node_modules", "prettier", "bin", "prettier.cjs");
  const batchSize = 50;

  for (let index = 0; index < files.length; index += batchSize) {
    const batch = files.slice(index, index + batchSize);
    const result = runWithArgs(process.execPath, [prettierCli, "--check", ...batch]);

    if (result !== 0) return result;
  }

  return 0;
}

function getStagedFiles() {
  try {
    const output = execSync("git diff --cached --name-only --diff-filter=ACM", {
      encoding: "utf-8",
    });
    return output.trim().split("\n").filter(Boolean);
  } catch {
    return [];
  }
}

function main() {
  log(
    `${colors.blue}╔════════════════════════════════════════════════════════════╗${colors.reset}`,
  );
  log(
    `${colors.blue}║${colors.reset}         🚀  Pre-commit checks running...                   ${colors.blue}║${colors.reset}`,
  );
  log(
    `${colors.blue}╚════════════════════════════════════════════════════════════╝${colors.reset}`,
  );
  log("");

  const stagedFiles = getStagedFiles();
  const hasApiFiles = stagedFiles.some((f) => f.startsWith("src/api/"));
  const nonApiStaged = stagedFiles.filter((f) => !f.startsWith("src/api/"));

  // Step 1: lint-staged
  log(`${colors.yellow}▶ Step 1/5:${colors.reset} Running lint-staged on changed files...`);
  if (run("npx lint-staged --no-hide-partially-staged") !== 0) {
    log(`   ${colors.red}✗${colors.reset} lint-staged failed`);
    process.exit(1);
  }
  log(`   ${colors.green}✓${colors.reset} lint-staged passed`);
  log("");

  // Step 2: ESLint — only staged src/ files, skip src/api/endpoints and src/api/models
  log(`${colors.yellow}▶ Step 2/5:${colors.reset} Running ESLint...`);
  const eslintFiles = stagedFiles
    .filter((f) => f.startsWith("src/"))
    .filter((f) => !f.startsWith("src/api/endpoints"))
    .filter((f) => !f.startsWith("src/api/models"))
    .filter((f) => /\.(js|jsx|ts|tsx)$/.test(f));
  const prettierFiles = stagedFiles.filter(
    (f) => f === ".prettierrc" || /\.(css|cjs|js|jsx|json|md|mjs|scss|ts|tsx|yaml|yml)$/.test(f),
  );

  if (eslintFiles.length === 0) {
    log(`   ${colors.cyan}ℹ${colors.reset} No staged src/ files to lint, skipping ESLint`);
    log(`   ${colors.green}✓${colors.reset} ESLint skipped`);
  } else {
    if (runEslintInBatches(eslintFiles) !== 0) {
      log(`   ${colors.red}✗${colors.reset} ESLint failed`);
      process.exit(1);
    }
    log(`   ${colors.green}✓${colors.reset} ESLint passed`);
  }
  log("");

  // Step 3: TypeScript
  log(`${colors.yellow}▶ Step 3/5:${colors.reset} Running TypeScript type check...`);
  if (hasApiFiles) {
    log(`   ${colors.cyan}ℹ${colors.reset} Checking TypeScript excluding src/api/ files...`);
    const tsconfig = JSON.parse(fs.readFileSync("./tsconfig.json", "utf-8"));
    tsconfig.exclude = Array.from(
      new Set([...(tsconfig.exclude || []), "src/api", "src/api/**"]),
    );
    fs.writeFileSync("./tsconfig.precommit.json", JSON.stringify(tsconfig, null, 2));
    const result = run("npx tsc --noEmit -p tsconfig.precommit.json");
    fs.unlinkSync("./tsconfig.precommit.json");
    if (result !== 0) {
      log(`   ${colors.red}✗${colors.reset} TypeScript check failed`);
      process.exit(1);
    }
    log(`   ${colors.green}✓${colors.reset} TypeScript check passed (src/api/ skipped)`);
  } else {
    if (run("npm run type-check") !== 0) {
      log(`   ${colors.red}✗${colors.reset} TypeScript check failed`);
      process.exit(1);
    }
    log(`   ${colors.green}✓${colors.reset} TypeScript check passed`);
  }
  log("");

  // Step 4: Prettier
  log(`${colors.yellow}▶ Step 4/5:${colors.reset} Running Prettier format check...`);
  if (prettierFiles.length === 0) {
    log(`   ${colors.cyan}ℹ${colors.reset} No staged files supported by Prettier, skipping format check`);
    log(`   ${colors.green}✓${colors.reset} Prettier skipped`);
  } else if (runPrettierInBatches(prettierFiles) !== 0) {
    log(`   ${colors.red}✗${colors.reset} Format check failed`);
    log(
      `   ${colors.yellow}Tip: Run 'npm run format' to fix formatting issues${colors.reset}`,
    );
    process.exit(1);
  }
  log(`   ${colors.green}✓${colors.reset} Format check passed`);
  log("");

  // Step 5: Build
  log(`${colors.yellow}▶ Step 5/5:${colors.reset} Running production build...`);
  if (nonApiStaged.length === 0) {
    log(
      `   ${colors.cyan}ℹ${colors.reset} Skipping build - only src/api/ files staged (auto-generated)`,
    );
    log(`   ${colors.green}✓${colors.reset} Build skipped (src/api/ only)`);
  } else {
    if (run("npm run build") !== 0) {
      log(`   ${colors.red}✗${colors.reset} Build failed`);
      process.exit(1);
    }
    log(`   ${colors.green}✓${colors.reset} Build passed`);
  }
  log("");

  log(
    `${colors.blue}╔════════════════════════════════════════════════════════════╗${colors.reset}`,
  );
  log(
    `${colors.blue}║${colors.reset}           ${colors.green}✅ All checks passed! Commit allowed${colors.reset}           ${colors.blue}║${colors.reset}`,
  );
  log(
    `${colors.blue}╚════════════════════════════════════════════════════════════╝${colors.reset}`,
  );
  log("");
}

main();
