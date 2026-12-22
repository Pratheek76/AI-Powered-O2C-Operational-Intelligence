# 🚀 AI-Powered Order-to-Cash (O2C) Operational Intelligence

An AI-powered operational intelligence application designed to transform complex ERP data into interactive, human-readable supply chain visualizations. The system integrates Large Language Models (LLMs) with graph-based data visualization to enable natural language querying, order lifecycle tracking, and operational risk analysis.

## ✨ Core Features

### 1. 🗣️ Conversational ERP Intelligence
- **Natural Language to SQL:** Uses OpenRouter API to translate business questions into SQL queries.
- **Conversational Queries:** Allows users to ask questions such as "Which products are currently at risk?" and "Trace the full lifecycle for order 740506".
- **Intelligent Fallback:** Includes a fallback mechanism to support core O2C analytics when LLM services are unavailable or rate-limited.

### 2. 🕸️ Interactive Graph Visualization
- **D3-Powered Visualization:** Uses interactive force-directed graphs to represent business entities and their relationships.
- **Lifecycle Tracking:** Visualizes connections between:
  - Sales Orders
  - Deliveries
  - Billing Documents
  - Customers
  - Payments
- **Hierarchical Graph Structure:** Organizes related entities into connected visual clusters for easier analysis.

### 3. 🛡️ Operational Risk Analysis
- **Risk Scoring:** Calculates operational risk scores based on delivery blocks, credit check statuses, and delayed deliveries.
- **Status Monitoring:** Helps identify potentially problematic orders and supply chain bottlenecks.
- **Interactive Audit Details:** Provides additional operational information when users select individual graph nodes.

## 🛠️ Technology Stack

- **Frontend:** Next.js, React.js
- **Graph Visualization:** D3.js, react-force-graph-2d
- **Backend:** Next.js API Routes
- **Database:** SQLite
- **Database Integration:** better-sqlite3
- **LLM Integration:** OpenRouter API
- **Styling:** CSS

## 🚀 Getting Started

### Prerequisites
- Node.js and npm
- OpenRouter API key

### Installation

1. Clone the repository:

   ```bash
   git clone YOUR_GITHUB_REPOSITORY_URL
   ```

2. Navigate to the project directory:

   ```bash
   cd AI-Powered-O2C-Operational-Intelligence
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Configure your environment variables by creating a `.env.local` file:

   ```env
   OPENROUTER_API_KEY=your_api_key_here
   ```

5. Start the development server:

   ```bash
   npm run dev
   ```

6. Open your browser at:

   `http://localhost:3000`

## 🔍 Example Queries

- Trace the lifecycle flow for order 750506.
- Show me all products currently at risk of delivery delay.
- Identify orders with delivery blocks.
- Analyse operational risks across the order lifecycle.

## 📂 Project Architecture

- **`src/app/api/chat/route.ts`** – Handles conversational requests, SQL generation, database execution, and graph data construction.
- **`src/app/page.tsx`** – Manages the application interface, graph visualization, and interactive components.
- **`src/app/globals.css`** – Contains application styling, layouts, and animations.
- **`data/`** – Contains project data and database resources.

## 🎯 Project Objective

To simplify complex Order-to-Cash operations by combining AI-powered natural language querying, interactive graph visualization, and operational risk analysis into a unified intelligence platform.

---

