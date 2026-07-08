# 📁 Dotfiles Manager

[![Node.js](https://img.shields.io/badge/Node.js-v18+-green?logo=node.js)](https://nodejs.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](http://makeapullrequest.com)

> 🔄 Backup and sync your dotfiles across machines using intelligent symlinks.

## 📋 Description

Dotfiles Manager simplifies the process of managing your configuration files across multiple machines. It creates symlinks from your home directory to a centralized backup, making it easy to keep your dotfiles in sync using Git or cloud storage.

## ✨ Features

- 🔗 **Smart Symlinks** - Automatically creates symlinks for managed files
- 💾 **Backup** - Safely backup all dotfiles with one command
- 🔄 **Sync** - Restore dotfiles on a new machine instantly
- 📦 **Archive** - Create tar.gz archives for easy transfer
- 🗑️ **Remove** - Stop managing files without losing them
- ℹ️ **Info** - View current configuration and status
- 🔒 **Safe** - Backs up existing files before creating symlinks

## 🛠️ Technologies

- Node.js
- [Commander.js](https://github.com/tj/commander.js) - CLI framework
- [Chalk](https://github.com/chalk/chalk) - Terminal string styling
- [Ora](https://github.com/sindresorhus/ora) - Elegant terminal spinners

## 📥 Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/dotfiles-manager.git

# Navigate to the project
cd dotfiles-manager

# Install dependencies
npm install

# Link globally (optional)
npm link
```

## 🚀 Usage

```bash
# Initialize dotfiles directory
dotfiles init

# Add files to manage
dotfiles add ~/.bashrc
dotfiles add ~/.vimrc
dotfiles add ~/.gitconfig --name gitconfig

# List managed files
dotfiles list

# Sync: backup local changes
dotfiles sync

# Sync: restore from backup
dotfiles sync --restore

# Create backup archive
dotfiles backup

# Restore from archive
dotfiles restore ~/dotfiles-backup-1234567890.tar.gz

# Remove from management
dotfiles remove bashrc

# Show info
dotfiles info
```

## 📁 Project Structure

```
dotfiles-manager/
├── index.js        # Main CLI logic
├── package.json    # Dependencies
├── LICENSE         # MIT License
└── README.md       # This file
```

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🤝 Contributing

Contributions are welcome! Feel free to open an issue or submit a pull request.

---

Made with ❤️ by [Nyox](https://github.com/yourusername)
