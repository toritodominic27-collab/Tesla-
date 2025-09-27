# MERAC Trading and Investment Platform

## Overview

MERAC is a trading and investment platform built with Node.js backend and vanilla HTML/CSS/JavaScript frontend. The platform provides users with investment management, TRON blockchain payment processing, referral systems, and real-time reporting capabilities. The system supports multiple investment plans with daily profit distributions and comprehensive user portfolio tracking.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Technology Stack**: Vanilla HTML, CSS, and JavaScript with no frontend frameworks
- **UI Design**: Glassmorphic design system with CSS custom properties for theming
- **Multi-language Support**: Supports both English (LTR) and Arabic (RTL) layouts with shared translation system
- **Responsive Design**: Mobile-first approach with CSS Grid and Flexbox
- **Icon System**: Lucide icons for consistent iconography throughout the application
- **Charting**: Chart.js integration for data visualization, reports, and analytics
- **Real-time Communication**: Socket.io client integration for live updates

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **API Design**: RESTful API structure with JSON responses
- **Middleware Stack**: CORS enabled, JSON body parsing, session management, static file serving
- **Session Management**: Express-session with configurable secret and timeout
- **Real-time Features**: Socket.io server for live payment monitoring and notifications
- **Scheduled Tasks**: Node-cron for automated daily profit distributions and maintenance tasks
- **Security**: bcrypt for password hashing with configurable rounds

### Data Storage Solutions
- **Primary Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Database Provider**: Neon serverless PostgreSQL with connection pooling
- **Fallback Storage**: SQLite3 for local development and backup scenarios
- **File Storage**: JSON-based data persistence for configuration and temporary data
- **Schema Management**: Drizzle migrations for database version control

### Database Schema Design
- **Users Table**: User authentication, profile data, and referral tracking
- **Investment Plans**: Configurable investment tiers with profit percentages and requirements
- **User Investments**: Active and historical investment tracking with profit calculations
- **Payments**: Deposit transaction records with TRON blockchain integration
- **Withdrawals**: Withdrawal requests and processing status tracking
- **Daily Profits**: Automated profit distribution history and calculations

### Authentication & Authorization
- **Authentication Method**: Session-based authentication with bcrypt password hashing
- **Session Storage**: Server-side session management with configurable timeouts
- **Password Security**: bcrypt with 12 rounds for secure password storage
- **User Registration**: Email uniqueness validation and referral code processing
- **Security Headers**: CORS configuration for cross-origin request handling

### Payment Processing System
- **Blockchain Integration**: TRON network support for TRC20 USDT transactions
- **Address Generation**: Unique deposit addresses for each user
- **Payment Monitoring**: Automated transaction monitoring and confirmation
- **Withdrawal Processing**: Batch withdrawal processing with fee calculations
- **Network Configuration**: Mainnet/testnet support with configurable endpoints

### Investment Management
- **Tiered Plans**: 11 VIP levels (VIP_0 to VIP_10) with increasing profit rates
- **Daily Distributions**: Automated daily profit calculations and distributions
- **Portfolio Tracking**: Real-time investment performance and earnings history
- **Referral System**: Multi-level referral tracking with commission structures
- **Risk Management**: Minimum investment requirements and withdrawal limits

### External Service Integrations
- **TronGrid API**: Blockchain transaction monitoring and balance queries
- **Email Services**: Automated email notifications for transactions and updates
- **WebSocket Services**: Real-time payment status updates and notifications

## External Dependencies

### Blockchain Services
- **TronGrid API**: TRON blockchain data and transaction monitoring
- **TRON Network**: TRC20 USDT token contract integration for payments
- **Address Generation**: TRON wallet address creation for user deposits

### Database Services
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **Drizzle ORM**: Type-safe database operations and schema management
- **SQLite3**: Local development database and backup storage

### Third-party Libraries
- **Chart.js**: Data visualization and reporting charts
- **Lucide Icons**: Consistent iconography system
- **Socket.io**: Real-time bidirectional communication
- **bcrypt**: Secure password hashing and verification
- **axios**: HTTP client for external API requests

### Development Tools
- **Node-cron**: Scheduled task automation for profit distributions
- **Express-session**: Session management and user authentication
- **CORS**: Cross-origin resource sharing configuration
- **dotenv**: Environment variable management for configuration