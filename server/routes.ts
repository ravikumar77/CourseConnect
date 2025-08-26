import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import multer from "multer";
import { storage } from "./storage";
import { setupAuth } from "./auth";
import { insertCourseSchema, insertModuleSchema, insertLessonSchema, insertLiveSessionSchema, insertCourseReviewSchema } from "@shared/schema";

// Configure multer for file uploads
const upload = multer({
  dest: 'uploads/',
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB limit
  },
  fileFilter: (req, file, cb) => {
    // Allow videos, images, and documents
    const allowedTypes = /jpeg|jpg|png|gif|mp4|mov|avi|pdf|doc|docx|ppt|pptx/;
    const extname = allowedTypes.test(file.originalname.toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Invalid file type'));
    }
  }
});

function requireAuth(req: any, res: any, next: any) {
  if (!req.isAuthenticated() || !req.user) {
    return res.status(401).json({ message: "Authentication required" });
  }
  next();
}

function requireRole(roles: string[]) {
  return (req: any, res: any, next: any) => {
    if (!req.isAuthenticated() || !req.user) {
      return res.status(401).json({ message: "Authentication required" });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Insufficient permissions" });
    }
    next();
  };
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup authentication
  setupAuth(app);

  // Course endpoints
  app.get("/api/courses", async (req, res) => {
    try {
      const { categoryId, instructorId, limit = 10, offset = 0 } = req.query;
      const courses = await storage.getCourses({
        categoryId: categoryId as string,
        instructorId: instructorId as string,
        limit: parseInt(limit as string),
        offset: parseInt(offset as string)
      });
      res.json(courses);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/courses/:id", async (req, res) => {
    try {
      const course = await storage.getCourse(req.params.id);
      if (!course) {
        return res.status(404).json({ message: "Course not found" });
      }
      res.json(course);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/courses", requireRole(['instructor', 'admin']), async (req, res) => {
    try {
      const courseData = insertCourseSchema.parse({
        ...req.body,
        instructorId: req.user!.id
      });
      const course = await storage.createCourse(courseData);
      res.status(201).json(course);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.put("/api/courses/:id", requireRole(['instructor', 'admin']), async (req, res) => {
    try {
      const course = await storage.getCourse(req.params.id);
      if (!course) {
        return res.status(404).json({ message: "Course not found" });
      }
      
      // Check if user owns the course or is admin
      if (course.instructorId !== req.user!.id && req.user!.role !== 'admin') {
        return res.status(403).json({ message: "Not authorized to update this course" });
      }

      const updatedCourse = await storage.updateCourse(req.params.id, req.body);
      res.json(updatedCourse);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.delete("/api/courses/:id", requireRole(['admin']), async (req, res) => {
    try {
      await storage.deleteCourse(req.params.id);
      res.sendStatus(204);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/courses/:id/modules", async (req, res) => {
    try {
      const modules = await storage.getModulesByCourse(req.params.id);
      res.json(modules);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/courses/:id/modules", requireRole(['instructor', 'admin']), async (req, res) => {
    try {
      const moduleData = insertModuleSchema.parse({
        ...req.body,
        courseId: req.params.id
      });
      const module = await storage.createModule(moduleData);
      res.status(201).json(module);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/courses/:id/enroll", requireAuth, async (req, res) => {
    try {
      const enrollment = await storage.enrollInCourse(req.user.id, req.params.id);
      res.status(201).json(enrollment);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.get("/api/courses/:id/students", requireRole(['instructor', 'admin']), async (req, res) => {
    try {
      const enrollments = await storage.getCourseEnrollments(req.params.id);
      res.json(enrollments);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/categories", async (req, res) => {
    try {
      const categories = await storage.getCategories();
      res.json(categories);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Live session endpoints
  app.get("/api/live-sessions", async (req, res) => {
    try {
      const { instructorId, status, limit = 10, offset = 0 } = req.query;
      const sessions = await storage.getLiveSessions({
        instructorId: instructorId as string,
        status: status as string,
        limit: parseInt(limit as string),
        offset: parseInt(offset as string)
      });
      res.json(sessions);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/live-sessions/:id", async (req, res) => {
    try {
      const session = await storage.getLiveSession(req.params.id);
      if (!session) {
        return res.status(404).json({ message: "Session not found" });
      }
      res.json(session);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/live-sessions", requireRole(['instructor']), async (req, res) => {
    try {
      const sessionData = insertLiveSessionSchema.parse({
        ...req.body,
        instructorId: req.user.id
      });
      const session = await storage.createLiveSession(sessionData);
      res.status(201).json(session);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.put("/api/live-sessions/:id", requireRole(['instructor', 'admin']), async (req, res) => {
    try {
      const session = await storage.getLiveSession(req.params.id);
      if (!session) {
        return res.status(404).json({ message: "Session not found" });
      }
      
      if (session.instructorId !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ message: "Not authorized to update this session" });
      }

      const updatedSession = await storage.updateLiveSession(req.params.id, req.body);
      res.json(updatedSession);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/live-sessions/:id/book", requireAuth, async (req, res) => {
    try {
      const booking = await storage.bookSession(req.user.id, req.params.id);
      res.status(201).json(booking);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.delete("/api/live-sessions/:id/booking", requireAuth, async (req, res) => {
    try {
      await storage.cancelBooking(req.user.id, req.params.id);
      res.sendStatus(204);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/live-sessions/:id/attendees", requireRole(['instructor', 'admin']), async (req, res) => {
    try {
      const bookings = await storage.getSessionBookings(req.params.id);
      res.json(bookings);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // User profile endpoints
  app.get("/api/users/profile", requireAuth, (req, res) => {
    res.json(req.user);
  });

  app.put("/api/users/profile", requireAuth, async (req, res) => {
    try {
      // Implementation would update user profile
      res.json({ message: "Profile updated successfully" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/users/:id/courses", requireAuth, async (req, res) => {
    try {
      const enrollments = await storage.getUserEnrollments(req.params.id);
      res.json(enrollments);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.put("/api/users/:id/progress", requireAuth, async (req, res) => {
    try {
      const { courseId, progress } = req.body;
      const enrollment = await storage.updateProgress(req.params.id, courseId, progress);
      res.json(enrollment);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Order endpoints
  app.get("/api/orders", requireAuth, async (req, res) => {
    try {
      const orders = await storage.getUserOrders(req.user.id);
      res.json(orders);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/orders/:id", requireAuth, async (req, res) => {
    try {
      const order = await storage.getOrder(req.params.id);
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      
      if (order.userId !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ message: "Not authorized to view this order" });
      }
      
      res.json(order);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/orders", requireAuth, async (req, res) => {
    try {
      const orderData = {
        ...req.body,
        userId: req.user.id
      };
      const order = await storage.createOrder(orderData);
      res.status(201).json(order);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Admin endpoints
  app.get("/api/admin/analytics", requireRole(['admin']), async (req, res) => {
    try {
      const stats = await storage.getPlatformStats();
      res.json(stats);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Course reviews
  app.post("/api/courses/:id/reviews", requireAuth, async (req, res) => {
    try {
      const reviewData = insertCourseReviewSchema.parse({
        ...req.body,
        userId: req.user.id,
        courseId: req.params.id
      });
      const review = await storage.createReview(reviewData);
      res.status(201).json(review);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.get("/api/courses/:id/reviews", async (req, res) => {
    try {
      const reviews = await storage.getCourseReviews(req.params.id);
      res.json(reviews);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // File upload endpoint
  app.post("/api/upload", requireAuth, upload.single('file'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }
      
      // In a real implementation, you would upload to cloud storage
      // For now, just return the file info
      res.json({
        filename: req.file.filename,
        originalName: req.file.originalname,
        size: req.file.size,
        url: `/uploads/${req.file.filename}`
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  const httpServer = createServer(app);

  // Setup WebSocket server for real-time features
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  wss.on('connection', (ws: WebSocket) => {
    console.log('New WebSocket connection');

    ws.on('message', (data: string) => {
      try {
        const message = JSON.parse(data);
        
        // Handle different message types
        switch (message.type) {
          case 'join_session':
            // Handle joining a live session
            ws.send(JSON.stringify({ type: 'session_joined', sessionId: message.sessionId }));
            break;
          case 'chat_message':
            // Broadcast chat message to all clients in the session
            wss.clients.forEach((client) => {
              if (client !== ws && client.readyState === WebSocket.OPEN) {
                client.send(JSON.stringify({
                  type: 'chat_message',
                  message: message.message,
                  sessionId: message.sessionId,
                  timestamp: new Date().toISOString()
                }));
              }
            });
            break;
        }
      } catch (error) {
        console.error('WebSocket message error:', error);
      }
    });

    ws.on('close', () => {
      console.log('WebSocket connection closed');
    });
  });

  return httpServer;
}
