# Product Dashboard

A small **Product Dashboard** built with **React**, **Vite**, **TailwindCSS**, and **shadcn/ui**.  
It fetches products from [DummyJSON API](https://dummyjson.com/docs/products) and supports **CRUD operations**, pagination, search, and loading states.

---

## Features

- Responsive dashboard layout (sidebar + header + main content)
- Product table with columns: `Title`, `Price`, `Category`, `Stock`
- Pagination: Next / Previous buttons
- Search input to filter products by name
- Loading skeleton and error states
- CRUD operations:
  - Add Product (Dialog form)
  - Edit Product (Dialog form)
  - Delete Product
- Integration with **React Query** for data fetching, caching, and mutations
- Optional: category filter and total count display
- Artificial delay demo (`?delay=1000`) to show loading states

---

## Tech Stack / Libraries Used

- React 18 + Vite
- TailwindCSS (v4)
- shadcn/ui components:
  - Card, Button, Table, Dialog, Input, Label, Select, Skeleton
- TanStack Query (React Query)
- clsx + tailwind-merge (for `cn` utility)
- Framer Motion
- Lucide React (icons)

---

## Project Structure

src/
├─ components/
│ └─ ui/ # shadcn UI components
├─ lib/
│ └─ utils.js # cn function
├─ App.jsx # main dashboard
├─ main.jsx # React entry
└─ index.css # Tailwind import

---

## Setup Instructions

1. **Clone the repository**
```bash
git clone <your-repo-url>
cd product-dashboard
npm install
npm run dev
Tailwind Setup Notes

index.css includes:

@import "tailwindcss";


Vite config (vite.config.js) contains:

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
});

Notes

Ensure src/components/ui/ contains all required UI components (Card, Button, Table, Dialog, etc.)

Make sure src/lib/utils.js exists with cn function:

import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}


Optional: clear Vite cache if alias resolution fails:

npm run dev -- --force

Deployment

Can be deployed to Vercel, Netlify, or any static hosting

Make sure to build before deploying:

npm run build


Output folder: dist/