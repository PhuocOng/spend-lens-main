# Spend Lens 💰

Spend Lens is a modern personal expense management application that helps users track and analyze their spending in a visual and efficient way.

## 🚀 Tech Stack

### Frontend

- **React 19.0** - Modern UI library
- **TypeScript** - Type-safe development
- **Vite** - Fast build tool and dev server
- **TailwindCSS 4.0** - Utility-first CSS framework
- **TanStack Router** - Type-safe routing for React
- **TanStack React DevTools** - Developer tools

### Backend

- **NestJS 11.0** - Scalable and modular Node.js framework
- **TypeScript** - Type-safe development
- **Express** - Web framework
- **RxJS** - Reactive programming
- **Jest** - Testing framework

### Development & Tools

- **pnpm** - High-performance package manager
- **ESLint** - Code linting
- **Prettier** - Code formatting
- **Docker** - Containerization (infrastructure)

## 📁 Project Structure

```
spend-lens/
├── frontend/          # React frontend application
├── backend/           # NestJS backend API
├── infra/            # Docker & infrastructure configs
└── README.md         # Project documentation
```

## 🛠 Development Setup

### System Requirements

- Node.js >= 18.0
- pnpm >= 8.0
- Docker (optional)

### Install Dependencies

```bash
# Install frontend dependencies
cd frontend
pnpm install

# Install backend dependencies
cd ../backend
pnpm install
```

### Run Development Server

**Frontend:**

```bash
cd frontend
pnpm dev
# Server will run at http://localhost:3000
```

**Backend:**

```bash
cd backend
pnpm start:dev
# API server will run at http://localhost:3001
```

## 🧪 Testing

**Frontend:**

```bash
cd frontend
pnpm test
```

**Backend:**

```bash
cd backend
pnpm test          # Unit tests
pnpm test:e2e      # End-to-end tests
pnpm test:cov      # Coverage report
```

## 📦 Build Production

**Frontend:**

```bash
cd frontend
pnpm build
```

**Backend:**

```bash
cd backend
pnpm build
pnpm start:prod
```

## 🎯 Key Features

- 📊 Expense overview dashboard
- 💳 Multi-account/wallet management
- 🏷 Expense categorization
- 📈 Reports and analytics charts
- 🎯 Budget setting and goal tracking
- 📱 Responsive, mobile-friendly interface
