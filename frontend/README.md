# WaterApp Frontend

This is a React + Vite application for the WaterApp project.
It was refactored from a single file `WaterApp.jsx` into a modular component structure.

## Project Structure

- **src/components**: Reusable UI components.
  - **ui**: General UI elements (Badges, Modals, Stars, Inputs).
  - **map**: Yandex Map integration components.
  - **onboarding**: Onboarding screens.
- **src/screens**: Main application screens (Home, Subscribe, Orders, etc.).
- **src/data**: Static data and constants (Translations, Regions, Sellers, Mock Data).
- **src/lib**: Utility functions and helpers.

## Prerequisites

- Node.js 18+ (tested on v18.20.8)

## Getting Started

1.  Current directory: `frontend`
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Run the development server:
    ```bash
    npm run dev
    ```
4.  Open [http://localhost:5173](http://localhost:5173) in your browser.

## Features

- **Region Selection**: Localized onboarding.
- **Water Marketplace**: Browse sellers, filter by type (Spring, Filtered, etc.).
- **Seller Details**: View products, reviews, certificates, and location.
- **Subscription Wizard**: Step-by-step subscription flow with contract agreement.
- **Order History**: Track past orders and status.
- **Map View**: Interactive map to find sellers near you.
- **Multilingual**: Support for Uzbek (Latin) and Russian.
