#!/usr/bin/env node

const { Command } = require('commander');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execSync } = require('child_process');
const chalk = require('chalk');
const ora = require('ora');

const program = new Command();

const DOTFILES_DIR = path.join(os.homedir(), '.dotfiles');
const CONFIG_FILE = path.join(DOTFILES_DIR, '.dotfiles-config.json');

function ensureDotfilesDir() {
  if (!fs.existsSync(DOTFILES_DIR)) {
    fs.mkdirSync(DOTFILES_DIR, { recursive: true });
  }
}

function loadConfig() {
  ensureDotfilesDir();
  if (fs.existsSync(CONFIG_FILE)) {
    return JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'));
  }
  return { files: [], lastSync: null };
}

function saveConfig(config) {
  ensureDotfilesDir();
  fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2));
}

function expandHome(filePath) {
  return filePath.replace(/^~/, os.homedir());
}

function createSymlink(source, target) {
  const targetDir = path.dirname(target);
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }

  if (fs.existsSync(target) || fs.lstatSync(target).isSymbolicLink()) {
    fs.unlinkSync(target);
  }

  fs.symlinkSync(source, target, fs.statSync(source).isDirectory() ? 'dir' : 'file');
}

program
  .name('dotfiles')
  .description('Backup and sync dotfiles between machines using symlinks')
  .version('1.0.0');

program
  .command('init')
  .description('Initialize dotfiles directory')
  .action(() => {
    ensureDotfilesDir();
    saveConfig({ files: [], lastSync: null });
    console.log(chalk.green(`✓ Dotfiles directory initialized at ${DOTFILES_DIR}`));
  });

program
  .command('add <file>')
  .description('Add a dotfile to manage')
  .option('-n, --name <name>', 'Custom name for the file')
  .action((file, options) => {
    const config = loadConfig();
    const expandedPath = expandHome(file);

    if (!fs.existsSync(expandedPath)) {
      console.log(chalk.red(`✗ File not found: ${expandedPath}`));
      return;
    }

    const name = options.name || path.basename(expandedPath);
    const destPath = path.join(DOTFILES_DIR, name);

    if (config.files.some(f => f.name === name)) {
      console.log(chalk.yellow(`⚠ File '${name}' is already being managed.`));
      return;
    }

    try {
      fs.copyFileSync(expandedPath, destPath);
      createSymlink(destPath, expandedPath);

      config.files.push({
        name,
        originalPath: expandedPath,
        addedAt: new Date().toISOString(),
      });

      saveConfig(config);
      console.log(chalk.green(`✓ Added '${name}' to managed dotfiles`));
    } catch (error) {
      console.log(chalk.red(`✗ Error adding file: ${error.message}`));
    }
  });

program
  .command('list')
  .alias('ls')
  .description('List all managed dotfiles')
  .action(() => {
    const config = loadConfig();

    if (config.files.length === 0) {
      console.log(chalk.yellow('No dotfiles being managed. Use "dotfiles add" to add some.'));
      return;
    }

    console.log(chalk.bold.cyan('\n📁 Managed Dotfiles:\n'));
    for (const file of config.files) {
      const exists = fs.existsSync(file.originalPath);
      const isSymlink = exists && fs.lstatSync(file.originalPath).isSymbolicLink();
      const status = isSymlink ? chalk.green('🔗 symlinked') : chalk.yellow('⚠ copied');

      console.log(`  ${chalk.white(file.name.padEnd(20))} ${status}`);
      console.log(`  ${chalk.gray(file.originalPath)}`);
    }
    console.log();
  });

program
  .command('sync')
  .description('Sync dotfiles: backup local changes and restore from backup')
  .option('-r, --restore', 'Restore from backup instead of backing up', false)
  .action((options) => {
    const config = loadConfig();
    const spinner = ora('Syncing dotfiles...').start();

    let successCount = 0;
    let errorCount = 0;

    for (const file of config.files) {
      try {
        if (options.restore) {
          if (fs.existsSync(path.join(DOTFILES_DIR, file.name))) {
            createSymlink(path.join(DOTFILES_DIR, file.name), file.originalPath);
            successCount++;
          }
        } else {
          if (fs.existsSync(file.originalPath)) {
            fs.copyFileSync(file.originalPath, path.join(DOTFILES_DIR, file.name));
            createSymlink(path.join(DOTFILES_DIR, file.name), file.originalPath);
            successCount++;
          }
        }
      } catch (error) {
        errorCount++;
      }
    }

    config.lastSync = new Date().toISOString();
    saveConfig(config);

    spinner.stop();

    if (errorCount === 0) {
      console.log(chalk.green(`✓ Synced ${successCount} dotfiles successfully!`));
    } else {
      console.log(chalk.yellow(`⚠ Synced ${successCount} files, ${errorCount} errors`));
    }
  });

program
  .command('remove <name>')
  .alias('rm')
  .description('Remove a dotfile from management')
  .option('--keep-file', 'Keep the file in dotfiles directory', false)
  .action((name, options) => {
    const config = loadConfig();
    const index = config.files.findIndex(f => f.name === name);

    if (index === -1) {
      console.log(chalk.red(`✗ File '${name}' is not being managed.`));
      return;
    }

    const file = config.files[index];

    try {
      if (fs.existsSync(file.originalPath) && fs.lstatSync(file.originalPath).isSymbolicLink()) {
        const backupPath = path.join(DOTFILES_DIR, name);
        fs.copyFileSync(backupPath, file.originalPath);
      }

      if (!options.keepFile) {
        const backupPath = path.join(DOTFILES_DIR, name);
        if (fs.existsSync(backupPath)) {
          fs.unlinkSync(backupPath);
        }
      }

      config.files.splice(index, 1);
      saveConfig(config);
      console.log(chalk.green(`✓ Removed '${name}' from managed dotfiles`));
    } catch (error) {
      console.log(chalk.red(`✗ Error removing file: ${error.message}`));
    }
  });

program
  .command('backup')
  .description('Backup all managed dotfiles to archive')
  .action(() => {
    const config = loadConfig();
    const archivePath = path.join(os.homedir(), `dotfiles-backup-${Date.now()}.tar.gz`);

    const filesToBackup = config.files.map(f => f.name).join(' ');
    try {
      execSync(`tar -czf "${archivePath}" -C "${DOTFILES_DIR}" ${filesToBackup}`);
      console.log(chalk.green(`✓ Backup created: ${archivePath}`));
    } catch (error) {
      console.log(chalk.red(`✗ Backup failed: ${error.message}`));
    }
  });

program
  .command('restore <archive>')
  .description('Restore dotfiles from archive')
  .action((archive) => {
    if (!fs.existsSync(archive)) {
      console.log(chalk.red(`✗ Archive not found: ${archive}`));
      return;
    }

    const spinner = ora('Restoring from archive...').start();

    try {
      execSync(`tar -xzf "${archive}" -C "${DOTFILES_DIR}"`);
      spinner.succeed(chalk.green('✓ Archive restored successfully'));

      const config = loadConfig();
      for (const file of config.files) {
        const backupPath = path.join(DOTFILES_DIR, file.name);
        if (fs.existsSync(backupPath)) {
          createSymlink(backupPath, file.originalPath);
        }
      }

      console.log(chalk.green('✓ All dotfiles re-symlinked'));
    } catch (error) {
      spinner.fail(chalk.red(`✗ Restore failed: ${error.message}`));
    }
  });

program
  .command('info')
  .description('Show dotfiles manager info')
  .action(() => {
    const config = loadConfig();

    console.log(chalk.bold.cyan('\nℹ️  Dotfiles Manager Info\n'));
    console.log(`  Dotfiles dir: ${chalk.white(DOTFILES_DIR)}`);
    console.log(`  Config file:  ${chalk.white(CONFIG_FILE)}`);
    console.log(`  Managed files: ${chalk.white(config.files.length)}`);
    console.log(`  Last sync:    ${chalk.white(config.lastSync || 'Never')}`);
    console.log();
  });

program.parse();
