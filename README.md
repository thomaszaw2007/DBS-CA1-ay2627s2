# HydroMax Shop - DBS CA1

## Project Description

An e-commerce application developed for ST0525 Database Systems CA1 using Node.js, Express and PostgreSQL.

## Features

- Create, retrieve, update and delete reviews.
- Review products from completed orders.
- Create comments and nested replies.
- Delete personal comments.
- Admin sales summary with filtering and sorting.
- CSV export.

## Technologies Used

- HTML, CSS and JavaScript
- Node.js
- Express.js
- PostgreSQL
- JWT Authentication

## Database Setup

1. Create a new PostgreSQL database named ecommerce if one does not already exist.
2. For a fresh database, execute CreateDbTable.sql.
3. Execute SeedData.sql to insert the initial data.
4. Execute the SQL files inside ecommerce/database in numerical order from 001 to 013.

Do not repeat the initial database setup on an existing working database.

## Application Setup

Open a terminal and run:

```powershell
cd ecommerce
npm install
```

Create a .env file inside the ecommerce folder:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=ecommerce
DB_USER=postgres
DB_PASSWORD=your_password
JWT_SECRET=your_secret
JWT_EXPIRES_IN=1h
PORT=3000
```

Replace the password and secret with your own values.

Start the application:

```powershell
npm start
```

Open http://localhost:3000 in your browser.

## Design Assumptions

- A member can submit one review per product.
- A deleted comment with replies is replaced by a deleted-comment placeholder.
- Deleting a review removes all its associated comments.
- Sales amounts are calculated using the current product price.
- Revenue is calculated from completed orders only.
