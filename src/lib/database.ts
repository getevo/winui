import Database from 'better-sqlite3';
import { faker } from '@faker-js/faker';
import path from 'path';

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  registrationDate: string;
  userGroup: 'admin' | 'user' | 'agent' | 'customer';
  status: 'active' | 'inactive' | 'blocked';
  avatar?: string;
  phone?: string;
  address?: string;
  company?: string;
  lastLogin?: string;
}

export interface UserFilters {
  search?: string;
  userGroup?: string;
  status?: string;
  dateFrom?: string;
  dateTo?: string;
}

export interface UserSort {
  field: 'firstName' | 'lastName' | 'email' | 'registrationDate';
  direction: 'asc' | 'desc';
}

export interface PaginatedUsers {
  users: User[];
  total: number;
  hasMore: boolean;
}

class UserDatabase {
  private db: Database.Database;

  constructor() {
    const dbPath = path.join(process.cwd(), 'users.db');
    console.log('Database path:', dbPath);
    this.db = new Database(dbPath);
    this.initializeDatabase();
  }

  private initializeDatabase() {
    // Create users table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        firstName TEXT NOT NULL,
        lastName TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        registrationDate TEXT NOT NULL,
        userGroup TEXT NOT NULL CHECK(userGroup IN ('admin', 'user', 'agent', 'customer')),
        status TEXT NOT NULL CHECK(status IN ('active', 'inactive', 'blocked')),
        avatar TEXT,
        phone TEXT,
        address TEXT,
        company TEXT,
        lastLogin TEXT
      )
    `);

    // Check if we need to seed data
    const count = this.db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number };
    if (count.count === 0) {
      this.seedDatabase();
    }
  }

  private seedDatabase() {
    console.log('Seeding database with 1000 users...');
    
    const insert = this.db.prepare(`
      INSERT INTO users (
        id, firstName, lastName, email, registrationDate, userGroup, status,
        avatar, phone, address, company, lastLogin
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const userGroups: User['userGroup'][] = ['admin', 'user', 'agent', 'customer'];
    const statuses: User['status'][] = ['active', 'inactive', 'blocked'];

    for (let i = 0; i < 1000; i++) {
      const user: Omit<User, 'id'> & { id: string } = {
        id: faker.string.uuid(),
        firstName: faker.person.firstName(),
        lastName: faker.person.lastName(),
        email: faker.internet.email(),
        registrationDate: faker.date.between({ 
          from: '2020-01-01', 
          to: '2024-12-31' 
        }).toISOString(),
        userGroup: faker.helpers.arrayElement(userGroups),
        status: faker.helpers.arrayElement(statuses),
        avatar: faker.image.avatar(),
        phone: faker.phone.number(),
        address: `${faker.location.streetAddress()}, ${faker.location.city()}, ${faker.location.state()} ${faker.location.zipCode()}`,
        company: faker.company.name(),
        lastLogin: faker.date.recent({ days: 30 }).toISOString(),
      };

      insert.run(
        user.id, user.firstName, user.lastName, user.email, user.registrationDate,
        user.userGroup, user.status, user.avatar, user.phone, user.address,
        user.company, user.lastLogin
      );
    }

    console.log('Database seeded successfully!');
  }

  getUsers(
    page: number = 1,
    limit: number = 50,
    filters: UserFilters = {},
    sort: UserSort = { field: 'firstName', direction: 'asc' }
  ): PaginatedUsers {
    let query = 'SELECT * FROM users WHERE 1=1';
    const params: (string | number)[] = [];

    // Apply filters
    if (filters.search) {
      query += ' AND (firstName LIKE ? OR lastName LIKE ? OR email LIKE ?)';
      const searchTerm = `%${filters.search}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    if (filters.userGroup) {
      query += ' AND userGroup = ?';
      params.push(filters.userGroup);
    }

    if (filters.status) {
      query += ' AND status = ?';
      params.push(filters.status);
    }

    if (filters.dateFrom) {
      query += ' AND registrationDate >= ?';
      params.push(filters.dateFrom);
    }

    if (filters.dateTo) {
      query += ' AND registrationDate <= ?';
      params.push(filters.dateTo);
    }

    // Get total count
    const countQuery = query.replace('SELECT *', 'SELECT COUNT(*) as total');
    const totalResult = this.db.prepare(countQuery).get(...params) as { total: number };
    const total = totalResult.total;

    // Apply sorting
    query += ` ORDER BY ${sort.field} ${sort.direction.toUpperCase()}`;

    // Apply pagination
    query += ' LIMIT ? OFFSET ?';
    params.push(limit, (page - 1) * limit);

    const users = this.db.prepare(query).all(...params) as User[];
    const hasMore = page * limit < total;

    return {
      users,
      total,
      hasMore
    };
  }

  getUserById(id: string): User | null {
    return this.db.prepare('SELECT * FROM users WHERE id = ?').get(id) as User || null;
  }

  updateUser(id: string, updates: Partial<User>): boolean {
    const fields = Object.keys(updates).filter(key => key !== 'id');
    if (fields.length === 0) return false;

    const setClause = fields.map(field => `${field} = ?`).join(', ');
    const query = `UPDATE users SET ${setClause} WHERE id = ?`;
    const values = [...fields.map(field => (updates as Record<string, unknown>)[field]), id];

    const result = this.db.prepare(query).run(...values);
    return result.changes > 0;
  }

  deleteUser(id: string): boolean {
    const result = this.db.prepare('DELETE FROM users WHERE id = ?').run(id);
    return result.changes > 0;
  }

  blockUser(id: string): boolean {
    return this.updateUser(id, { status: 'blocked' });
  }

  unblockUser(id: string): boolean {
    return this.updateUser(id, { status: 'active' });
  }
}

// Singleton instance
let dbInstance: UserDatabase | null = null;

export function getUserDatabase(): UserDatabase {
  if (!dbInstance) {
    dbInstance = new UserDatabase();
  }
  return dbInstance;
}