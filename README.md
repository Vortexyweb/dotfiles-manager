# 🎯 Dotfiles Manager | Gerenciador de Dotfiles

[![Node.js](https://img.shields.io/badge/Node.js-v18+-green?logo=node.js)](https://nodejs.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](http://makeapullrequest.com)

## 🚀 O que é o Dotfiles Manager?
Faça backup e sincronize seus dotfiles entre computadores usando symlinks inteligentes. O Dotfiles Manager simplifica o processo de gerenciar seus arquivos de configuração entre múltiplas máquinas, criando symlinks do seu diretório home para um backup centralizado.

## ⚡ Funcionalidades Principais
- **Symlinks Inteligentes** — Cria symlinks automaticamente para os arquivos gerenciados
- **Backup** — Faça backup de todos os dotfiles com um único comando
- **Sincronização** — Restaure dotfiles em uma nova máquina instantaneamente
- **Arquivo** — Crie arquivos tar.gz para fácil transferência
- **Remoção** — Pare de gerenciar arquivos sem perdê-los
- **Informações** — Visualize a configuração e o status atual
- **Seguro** — Backup de arquivos existentes antes de criar symlinks

## 🛠️ Tecnologias Utilizadas
- **Node.js** — Ambiente de execução
- [Commander.js](https://github.com/tj/commander.js) — Framework de CLI
- [Chalk](https://github.com/chalk/chalk) — Estilização de strings no terminal
- [Ora](https://github.com/sindresorhus/ora) — Spinners elegantes para o terminal

## 📦 Como Usar

```bash
# Inicializar o diretório de dotfiles
dotfiles init

# Adicionar arquivos para gerenciar
dotfiles add ~/.bashrc
dotfiles add ~/.vimrc
dotfiles add ~/.gitconfig --name gitconfig

# Listar arquivos gerenciados
dotfiles list

# Sincronizar: backup das alterações locais
dotfiles sync

# Sincronizar: restaurar a partir do backup
dotfiles sync --restore

# Criar arquivo de backup
dotfiles backup

# Restaurar a partir de um arquivo
dotfiles restore ~/dotfiles-backup-1234567890.tar.gz

# Remover do gerenciamento
dotfiles remove bashrc

# Exibir informações
dotfiles info
```

## 🔧 Como Instalar e Rodar Localmente

1. Clone o repositório:
```bash
git clone https://github.com/yourusername/dotfiles-manager.git
```

2. Navegue até o projeto e instale as dependências:
```bash
cd dotfiles-manager
npm install
```

3. (Opcional) Instale globalmente:
```bash
npm link
```

## 📁 Estrutura do Projeto

```
dotfiles-manager/
├── index.js        # Lógica principal do CLI
├── package.json    # Dependências
├── LICENSE         # Licença MIT
└── README.md       # Este arquivo
```

## 👤 Autor

[Nyox](https://github.com/yourusername) — Desenvolvedor apaixonado por ferramentas de produtividade para desenvolvedores.

## 📄 Licença

Este projeto está licenciado sob a Licença MIT. Consulte o arquivo [LICENSE](LICENSE) para mais detalhes.
