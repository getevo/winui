import { NextRequest, NextResponse } from 'next/server';
import { getUserDatabase, UserFilters, UserSort } from '@/lib/database';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    
    // Pagination
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '50');
    
    // Filters
    const filters: UserFilters = {
      search: searchParams.get('search') || undefined,
      userGroup: searchParams.get('userGroup') || undefined,
      status: searchParams.get('status') || undefined,
      dateFrom: searchParams.get('dateFrom') || undefined,
      dateTo: searchParams.get('dateTo') || undefined,
    };
    
    // Sorting
    const sortField = searchParams.get('sortField') as 'firstName' | 'lastName' | 'email' | 'registrationDate' || 'firstName';
    const sortDirection = searchParams.get('sortDirection') as 'asc' | 'desc' || 'asc';
    
    const sort: UserSort = {
      field: sortField,
      direction: sortDirection,
    };
    
    console.log('Fetching users with params:', { page, limit, filters, sort });
    const db = getUserDatabase();
    const result = db.getUsers(page, limit, filters, sort);
    console.log('API result:', result);
    
    return NextResponse.json(result);
  } catch (error) {
    console.error('Error fetching users:', error);
    // Return a fallback response structure to prevent frontend errors
    return NextResponse.json({
      users: [],
      total: 0,
      hasMore: false,
      error: 'Database error occurred'
    });
  }
}