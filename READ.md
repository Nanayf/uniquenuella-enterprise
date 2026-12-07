# Unique Nuella – Stock Management System

## 1. Project Overview

Unique Nuella is a web-based stock management system developed to help a wholesale business manage its inventory efficiently.

The system allows an administrator to record incoming and outgoing stock, monitor product balances, and review transaction history.

It also provides a viewer account that allows authorized users to monitor stock levels and transaction records without making changes.

## 2. Business Problem

Before implementing the system, managing stock records manually could make it difficult to:

- Track incoming and outgoing goods.
- Know the remaining quantity of individual products.
- Review previous stock transactions.
- Identify stock discrepancies.
- Access inventory information conveniently.

## 3. Project Objectives

The main objectives were to:

- Digitize inventory records.
- Improve stock tracking and accuracy.
- Make product balances accessible.
- Maintain transaction history.
- Provide different access levels for administrators and viewers.

## 4. Key Features

### Product Management
- Add and manage products.
- View individual product balances.

### Stock Management
- Record incoming stock (Stock IN).
- Record outgoing stock (Stock OUT).
- Automatically update product balances.

### Transaction History
- View previous stock transactions.
- Search transaction records.
- Track product movements.

### Record Management
- Edit incorrect transactions.
- Delete mistaken transactions.

### User Access Control
- Administrator account for managing inventory.
- Viewer account for monitoring stock and transaction history.

## 5. Technology Stack

| Technology | Purpose |
|---|---|
| HTML5 | Application structure |
| CSS3 | User interface and styling |
| JavaScript | Application logic |
| Supabase | Database and authentication |
| PostgreSQL | Data storage |
| Vercel | Application deployment |
| Git & GitHub | Version control |

## 6. System Architecture

The application uses a client-server architecture.

1. Users access the application through a web browser.
2. Supabase Authentication handles user login.
3. JavaScript communicates with Supabase.
4. PostgreSQL stores product and transaction records.
5. Role-based access determines available functionality.

## 7. User Roles

### Administrator
- Add products.
- Record stock IN and OUT.
- Edit transactions.
- Delete incorrect transactions.
- Monitor inventory.

### Viewer
- View available products.
- Check individual product balances.
- Search transaction history.
- Monitor stock movements.

## 8. Database Structure

The application uses three main database tables:

- `products` – Stores product information.
- `transactions` – Stores stock IN and OUT records.
- `profiles` – Stores user profile and role information.

## 9. Deployment

The application is deployed using Vercel and uses Supabase as its backend service.

## 10. Challenges and Solutions

Some of the important implementation areas included:

- Implementing authentication.
- Separating administrator and viewer permissions.
- Connecting the frontend to Supabase.
- Maintaining accurate stock balances.
- Managing transaction records.

## 11. Future Improvements

Potential improvements include:

- Inventory reporting and analytics.
- Exporting transaction records.
- Improved mobile experience.
- Low-stock notifications.
- More advanced reporting features.

## 12. Project Purpose

This project demonstrates practical experience in frontend development, database integration, authentication, role-based access control, and deployment.

**Developer:** Edward Yaw Frimpong

**Project:** Unique Nuella Stock Management System

## 13. Application Screenshots

### Login Page
![Login Page](screenshots/login.png)

### Administrator Dashboard
![Admin Dashboard](screenshots/admin-dashboard.png)

### Viewer Dashboard
![Viewer Dashboard](screenshots/viewer-dashboard.png)

### Transaction History
![Transaction History](screenshots/transaction-history.png)
