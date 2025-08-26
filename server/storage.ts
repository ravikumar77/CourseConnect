import { 
  users, courses, modules, lessons, enrollments, liveSessions, 
  sessionBookings, orders, orderItems, courseReviews, categories,
  userProgress, certificates, fileUploads,
  type User, type InsertUser, type Course, type InsertCourse,
  type Module, type InsertModule, type Lesson, type InsertLesson,
  type LiveSession, type InsertLiveSession, type Enrollment,
  type SessionBooking, type Order, type InsertOrder, type OrderItem,
  type CourseReview, type InsertCourseReview, type Category,
  type UserProgress, type Certificate, type FileUpload
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, asc, and, sql, count, avg } from "drizzle-orm";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { pool } from "./db";

const PostgresSessionStore = connectPg(session);

export interface IStorage {
  // Session store
  sessionStore: session.Store;
  
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserStripeInfo(userId: string, customerId: string, subscriptionId: string): Promise<User>;
  
  // Course operations
  getCourses(filters?: { categoryId?: string; instructorId?: string; limit?: number; offset?: number }): Promise<Course[]>;
  getCourse(id: string): Promise<Course | undefined>;
  createCourse(course: InsertCourse): Promise<Course>;
  updateCourse(id: string, course: Partial<InsertCourse>): Promise<Course>;
  deleteCourse(id: string): Promise<void>;
  
  // Module operations
  getModulesByCourse(courseId: string): Promise<Module[]>;
  createModule(module: InsertModule): Promise<Module>;
  updateModule(id: string, module: Partial<InsertModule>): Promise<Module>;
  deleteModule(id: string): Promise<void>;
  
  // Lesson operations
  getLessonsByModule(moduleId: string): Promise<Lesson[]>;
  createLesson(lesson: InsertLesson): Promise<Lesson>;
  updateLesson(id: string, lesson: Partial<InsertLesson>): Promise<Lesson>;
  deleteLesson(id: string): Promise<void>;
  
  // Enrollment operations
  enrollInCourse(userId: string, courseId: string): Promise<Enrollment>;
  getUserEnrollments(userId: string): Promise<Enrollment[]>;
  getCourseEnrollments(courseId: string): Promise<Enrollment[]>;
  updateProgress(userId: string, courseId: string, progress: number): Promise<Enrollment>;
  
  // Live session operations
  getLiveSessions(filters?: { instructorId?: string; status?: string; limit?: number; offset?: number }): Promise<LiveSession[]>;
  getLiveSession(id: string): Promise<LiveSession | undefined>;
  createLiveSession(session: InsertLiveSession): Promise<LiveSession>;
  updateLiveSession(id: string, session: Partial<InsertLiveSession>): Promise<LiveSession>;
  deleteLiveSession(id: string): Promise<void>;
  
  // Session booking operations
  bookSession(userId: string, sessionId: string): Promise<SessionBooking>;
  cancelBooking(userId: string, sessionId: string): Promise<void>;
  getSessionBookings(sessionId: string): Promise<SessionBooking[]>;
  getUserBookings(userId: string): Promise<SessionBooking[]>;
  
  // Order operations
  createOrder(order: InsertOrder): Promise<Order>;
  getOrder(id: string): Promise<Order | undefined>;
  getUserOrders(userId: string): Promise<Order[]>;
  updateOrderStatus(id: string, status: string, paymentIntentId?: string): Promise<Order>;
  
  // Category operations
  getCategories(): Promise<Category[]>;
  
  // Review operations
  createReview(review: InsertCourseReview): Promise<CourseReview>;
  getCourseReviews(courseId: string): Promise<CourseReview[]>;
  
  // Statistics
  getPlatformStats(): Promise<{
    totalUsers: number;
    totalCourses: number;
    totalEnrollments: number;
    totalRevenue: number;
  }>;
  
  // User progress
  updateUserProgress(userId: string, lessonId: string, watchTime: number, isCompleted: boolean): Promise<UserProgress>;
  getUserProgress(userId: string, courseId: string): Promise<UserProgress[]>;
}

export class DatabaseStorage implements IStorage {
  sessionStore: session.Store;

  constructor() {
    this.sessionStore = new PostgresSessionStore({ 
      pool, 
      createTableIfMissing: true 
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async updateUserStripeInfo(userId: string, customerId: string, subscriptionId: string): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ stripeCustomerId: customerId, stripeSubscriptionId: subscriptionId })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  async getCourses(filters?: { categoryId?: string; instructorId?: string; limit?: number; offset?: number }): Promise<Course[]> {
    const conditions = [eq(courses.isPublished, true)];
    
    if (filters?.categoryId) {
      conditions.push(eq(courses.categoryId, filters.categoryId));
    }
    
    if (filters?.instructorId) {
      conditions.push(eq(courses.instructorId, filters.instructorId));
    }
    
    let query = db.select().from(courses)
      .where(and(...conditions))
      .orderBy(desc(courses.createdAt));
    
    if (filters?.limit) {
      query = query.limit(filters.limit);
    }
    
    if (filters?.offset) {
      query = query.offset(filters.offset);
    }
    
    return await query;
  }

  async getCourse(id: string): Promise<Course | undefined> {
    const [course] = await db.select().from(courses).where(eq(courses.id, id));
    return course || undefined;
  }

  async createCourse(course: InsertCourse): Promise<Course> {
    const [newCourse] = await db
      .insert(courses)
      .values(course)
      .returning();
    return newCourse;
  }

  async updateCourse(id: string, course: Partial<InsertCourse>): Promise<Course> {
    const [updatedCourse] = await db
      .update(courses)
      .set({ ...course, updatedAt: new Date() })
      .where(eq(courses.id, id))
      .returning();
    return updatedCourse;
  }

  async deleteCourse(id: string): Promise<void> {
    await db.delete(courses).where(eq(courses.id, id));
  }

  async getModulesByCourse(courseId: string): Promise<Module[]> {
    return db.select().from(modules)
      .where(eq(modules.courseId, courseId))
      .orderBy(asc(modules.orderIndex));
  }

  async createModule(module: InsertModule): Promise<Module> {
    const [newModule] = await db
      .insert(modules)
      .values(module)
      .returning();
    return newModule;
  }

  async updateModule(id: string, module: Partial<InsertModule>): Promise<Module> {
    const [updatedModule] = await db
      .update(modules)
      .set(module)
      .where(eq(modules.id, id))
      .returning();
    return updatedModule;
  }

  async deleteModule(id: string): Promise<void> {
    await db.delete(modules).where(eq(modules.id, id));
  }

  async getLessonsByModule(moduleId: string): Promise<Lesson[]> {
    return db.select().from(lessons)
      .where(eq(lessons.moduleId, moduleId))
      .orderBy(asc(lessons.orderIndex));
  }

  async createLesson(lesson: InsertLesson): Promise<Lesson> {
    const [newLesson] = await db
      .insert(lessons)
      .values(lesson)
      .returning();
    return newLesson;
  }

  async updateLesson(id: string, lesson: Partial<InsertLesson>): Promise<Lesson> {
    const [updatedLesson] = await db
      .update(lessons)
      .set(lesson)
      .where(eq(lessons.id, id))
      .returning();
    return updatedLesson;
  }

  async deleteLesson(id: string): Promise<void> {
    await db.delete(lessons).where(eq(lessons.id, id));
  }

  async enrollInCourse(userId: string, courseId: string): Promise<Enrollment> {
    const [enrollment] = await db
      .insert(enrollments)
      .values({ userId, courseId })
      .returning();
    
    // Update course enrollment count
    await db
      .update(courses)
      .set({ enrollmentCount: sql`${courses.enrollmentCount} + 1` })
      .where(eq(courses.id, courseId));
    
    return enrollment;
  }

  async getUserEnrollments(userId: string): Promise<Enrollment[]> {
    return db.select().from(enrollments)
      .where(eq(enrollments.userId, userId))
      .orderBy(desc(enrollments.enrolledAt));
  }

  async getCourseEnrollments(courseId: string): Promise<Enrollment[]> {
    return db.select().from(enrollments)
      .where(eq(enrollments.courseId, courseId))
      .orderBy(desc(enrollments.enrolledAt));
  }

  async updateProgress(userId: string, courseId: string, progress: number): Promise<Enrollment> {
    const [enrollment] = await db
      .update(enrollments)
      .set({ 
        progress,
        isCompleted: progress >= 100,
        completedAt: progress >= 100 ? new Date() : null
      })
      .where(and(eq(enrollments.userId, userId), eq(enrollments.courseId, courseId)))
      .returning();
    return enrollment;
  }

  async getLiveSessions(filters?: { instructorId?: string; status?: string; limit?: number; offset?: number }): Promise<LiveSession[]> {
    let query = db.select().from(liveSessions);
    
    const conditions = [];
    
    if (filters?.instructorId) {
      conditions.push(eq(liveSessions.instructorId, filters.instructorId));
    }
    
    if (filters?.status) {
      conditions.push(eq(liveSessions.status, filters.status as any));
    }
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    
    if (filters?.limit) {
      query = query.limit(filters.limit);
    }
    
    if (filters?.offset) {
      query = query.offset(filters.offset);
    }
    
    return query.orderBy(asc(liveSessions.scheduledAt));
  }

  async getLiveSession(id: string): Promise<LiveSession | undefined> {
    const [session] = await db.select().from(liveSessions).where(eq(liveSessions.id, id));
    return session || undefined;
  }

  async createLiveSession(session: InsertLiveSession): Promise<LiveSession> {
    const [newSession] = await db
      .insert(liveSessions)
      .values(session)
      .returning();
    return newSession;
  }

  async updateLiveSession(id: string, session: Partial<InsertLiveSession>): Promise<LiveSession> {
    const [updatedSession] = await db
      .update(liveSessions)
      .set(session)
      .where(eq(liveSessions.id, id))
      .returning();
    return updatedSession;
  }

  async deleteLiveSession(id: string): Promise<void> {
    await db.delete(liveSessions).where(eq(liveSessions.id, id));
  }

  async bookSession(userId: string, sessionId: string): Promise<SessionBooking> {
    const [booking] = await db
      .insert(sessionBookings)
      .values({ userId, sessionId })
      .returning();
    return booking;
  }

  async cancelBooking(userId: string, sessionId: string): Promise<void> {
    await db.delete(sessionBookings)
      .where(and(eq(sessionBookings.userId, userId), eq(sessionBookings.sessionId, sessionId)));
  }

  async getSessionBookings(sessionId: string): Promise<SessionBooking[]> {
    return db.select().from(sessionBookings)
      .where(eq(sessionBookings.sessionId, sessionId))
      .orderBy(desc(sessionBookings.bookedAt));
  }

  async getUserBookings(userId: string): Promise<SessionBooking[]> {
    return db.select().from(sessionBookings)
      .where(eq(sessionBookings.userId, userId))
      .orderBy(desc(sessionBookings.bookedAt));
  }

  async createOrder(order: InsertOrder): Promise<Order> {
    const [newOrder] = await db
      .insert(orders)
      .values(order)
      .returning();
    return newOrder;
  }

  async getOrder(id: string): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order || undefined;
  }

  async getUserOrders(userId: string): Promise<Order[]> {
    return db.select().from(orders)
      .where(eq(orders.userId, userId))
      .orderBy(desc(orders.createdAt));
  }

  async updateOrderStatus(id: string, status: string, paymentIntentId?: string): Promise<Order> {
    const updateData: any = { status };
    if (paymentIntentId) {
      updateData.paymentIntentId = paymentIntentId;
    }
    
    const [order] = await db
      .update(orders)
      .set(updateData)
      .where(eq(orders.id, id))
      .returning();
    return order;
  }

  async getCategories(): Promise<Category[]> {
    return db.select().from(categories).orderBy(asc(categories.name));
  }

  async createReview(review: InsertCourseReview): Promise<CourseReview> {
    const [newReview] = await db
      .insert(courseReviews)
      .values(review)
      .returning();
    
    // Update course rating
    const [{ avgRating }] = await db
      .select({ avgRating: avg(courseReviews.rating) })
      .from(courseReviews)
      .where(eq(courseReviews.courseId, review.courseId));
    
    await db
      .update(courses)
      .set({ rating: avgRating?.toString() })
      .where(eq(courses.id, review.courseId));
    
    return newReview;
  }

  async getCourseReviews(courseId: string): Promise<CourseReview[]> {
    return db.select().from(courseReviews)
      .where(eq(courseReviews.courseId, courseId))
      .orderBy(desc(courseReviews.createdAt));
  }

  async getPlatformStats(): Promise<{
    totalUsers: number;
    totalCourses: number;
    totalEnrollments: number;
    totalRevenue: number;
  }> {
    const [userCount] = await db.select({ count: count() }).from(users);
    const [courseCount] = await db.select({ count: count() }).from(courses);
    const [enrollmentCount] = await db.select({ count: count() }).from(enrollments);
    const [revenueSum] = await db
      .select({ sum: sql<number>`COALESCE(SUM(${orders.totalAmount}), 0)` })
      .from(orders)
      .where(eq(orders.status, 'completed'));
    
    return {
      totalUsers: userCount.count,
      totalCourses: courseCount.count,
      totalEnrollments: enrollmentCount.count,
      totalRevenue: Number(revenueSum.sum) || 0
    };
  }

  async updateUserProgress(userId: string, lessonId: string, watchTime: number, isCompleted: boolean): Promise<UserProgress> {
    const existing = await db.select().from(userProgress)
      .where(and(eq(userProgress.userId, userId), eq(userProgress.lessonId, lessonId)));
    
    if (existing.length > 0) {
      const [updated] = await db
        .update(userProgress)
        .set({ 
          watchTime, 
          isCompleted,
          completedAt: isCompleted ? new Date() : null
        })
        .where(and(eq(userProgress.userId, userId), eq(userProgress.lessonId, lessonId)))
        .returning();
      return updated;
    } else {
      const [created] = await db
        .insert(userProgress)
        .values({ 
          userId, 
          lessonId, 
          watchTime, 
          isCompleted,
          completedAt: isCompleted ? new Date() : null
        })
        .returning();
      return created;
    }
  }

  async getUserProgress(userId: string, courseId: string): Promise<UserProgress[]> {
    return db.select()
      .from(userProgress)
      .innerJoin(lessons, eq(userProgress.lessonId, lessons.id))
      .innerJoin(modules, eq(lessons.moduleId, modules.id))
      .where(and(eq(userProgress.userId, userId), eq(modules.courseId, courseId)));
  }
}

export const storage = new DatabaseStorage();
