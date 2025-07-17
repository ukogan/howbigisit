# US State Size Comparison App

## Overview

This project is an interactive web application that replicates the functionality of thetruesize.com but focuses on U.S. states instead of countries. Users can drag and drop state outlines across an interactive map to visualize how their sizes change based on latitude and map projection distortion.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

The application follows a full-stack monorepo architecture with a clear separation between frontend and backend components:

- **Frontend**: React-based single-page application with TypeScript
- **Backend**: Express.js server with TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **Build System**: Vite for frontend bundling and development
- **Styling**: Tailwind CSS with shadcn/ui components

## Key Components

### Frontend Architecture

**Framework**: React 18 with TypeScript, using functional components and hooks
- **Routing**: Wouter for client-side routing
- **State Management**: React hooks (useState, useRef, useCallback) for local state
- **Data Fetching**: TanStack Query for server state management
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **UI Components**: shadcn/ui component library built on Radix UI primitives

**Core Components**:
- `USMap`: Main interactive map component using D3.js for rendering
- `ControlPanel`: UI controls for toggling features and resetting states
- `StatsPanel`: Displays current selection and scaling information
- `HelpModal`: User guidance and instructions

### Backend Architecture

**Framework**: Express.js with TypeScript
- **API Structure**: RESTful endpoints with `/api` prefix
- **Database**: PostgreSQL with Drizzle ORM for type-safe queries
- **Session Management**: Ready for connect-pg-simple integration
- **Development**: Hot reload and error handling for development environment

### Data Layer

**Database**: PostgreSQL with Drizzle ORM
- **Schema**: Defined in `shared/schema.ts` for type safety across frontend/backend
- **Migrations**: Managed through Drizzle Kit
- **Connection**: Neon Database serverless driver for PostgreSQL

**State Management**: 
- Interactive map state managed through custom `useMapInteraction` hook
- Application state stored in React components with proper TypeScript typing

### Visualization Engine

**D3.js Integration**: Used for SVG-based map rendering and mathematical calculations
- **Projection Handling**: Mock projection calculations for state scaling based on latitude
- **Drag & Drop**: Custom drag behavior implementation with D3 event handling
- **State Transformations**: Real-time scaling and positioning based on map coordinates

## Data Flow

1. **User Interaction**: User clicks on a state to select it
2. **State Selection**: Selected state is highlighted and becomes draggable
3. **Drag Operation**: As user drags, state position is updated in real-time with boundary constraints
4. **Scale Calculation**: Based on new latitude position, scaling factor is calculated
5. **Visual Update**: State is transformed (scaled/positioned) using SVG transform attributes
6. **Stats Update**: Control panel shows current scaling factor and latitude information

## Recent Changes

**July 17, 2025**: 
- ✓ Implemented complete drag-and-drop functionality for states
- ✓ Fixed SVG transform application using proper SVG attributes instead of CSS transforms
- ✓ Resolved closure issues in event handlers using refs for current state access
- ✓ Added canvas boundary constraints to prevent states from being dragged off-screen
- ✓ Fixed drag offset calculation to ensure states start dragging from their current position
- ✓ Added state deselection functionality (click background or another state)
- ✓ Maintained smooth scaling based on latitude position during drag operations
- ✓ Replaced mock state data with authentic US Census Bureau geographic boundary data
- ✓ Integrated us-atlas package with official TopoJSON data for all 50 US states
- ✓ Implemented layered rendering system with base states and movable copies
- ✓ Fixed z-index issues by creating separate SVG groups for proper layering
- ✓ Resolved coordinate system mismatch using SVG getBBox() for accurate positioning
- ✓ Added fixed offset approach for draggable copy positioning (10px offset)

## External Dependencies

### Core Libraries
- **D3.js**: For data visualization, SVG manipulation, and mathematical calculations
- **React Query**: For caching and server state management
- **Drizzle ORM**: For type-safe database operations
- **Neon Database**: Serverless PostgreSQL provider

### UI Framework
- **Radix UI**: Headless UI components for accessibility
- **Tailwind CSS**: Utility-first CSS framework
- **shadcn/ui**: Pre-built component library

### Development Tools
- **Vite**: Fast build tool and development server
- **TypeScript**: Type safety across the entire application
- **ESBuild**: Fast JavaScript/TypeScript bundler for production

## Deployment Strategy

**Development**:
- Vite development server for frontend with hot module replacement
- Express server with TypeScript compilation via tsx
- Database migrations handled through Drizzle Kit

**Production**:
- Frontend built with Vite and served as static files
- Backend bundled with ESBuild for Node.js execution
- Database schema deployed via Drizzle migrations
- Environment variables for database connection and configuration

**Key Scripts**:
- `dev`: Start development server with hot reload
- `build`: Build both frontend and backend for production
- `start`: Run production server
- `db:push`: Apply database schema changes

The application is designed to be deployed on platforms like Replit, Vercel, or similar services that support full-stack applications with PostgreSQL databases.