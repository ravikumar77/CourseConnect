import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookOpen, Users, Star, DollarSign, Calendar, MoreHorizontal } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import type { Course, LiveSession } from "@shared/schema";

export default function InstructorDashboard() {
  const { user } = useAuth();

  const { data: courses = [], isLoading: coursesLoading } = useQuery<Course[]>({
    queryKey: ["/api/courses"],
    select: (data) => data.filter(course => course.instructorId === user?.id),
    enabled: !!user?.id,
  });

  const { data: sessions = [] } = useQuery<LiveSession[]>({
    queryKey: ["/api/live-sessions"],
    select: (data) => data.filter(session => session.instructorId === user?.id),
    enabled: !!user?.id,
  });

  const totalStudents = courses.reduce((acc, course) => acc + (course.enrollmentCount || 0), 0);
  const averageRating = courses.length > 0 
    ? courses.reduce((acc, course) => acc + parseFloat(course.rating || '0'), 0) / courses.length 
    : 0;
  const monthlyEarnings = courses.reduce((acc, course) => 
    acc + ((course.enrollmentCount || 0) * parseFloat(course.price)), 0) * 0.7; // 70% commission

  if (coursesLoading) {
    return (
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/2 mb-4"></div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-24 bg-gray-200 rounded-xl"></div>
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2" data-testid="heading-instructor-dashboard">
            Instructor Dashboard
          </h2>
          <p className="text-lg text-gray-600">Manage your courses and track your teaching performance</p>
        </div>

        {/* Instructor Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <Card className="border border-gray-200">
            <CardContent className="p-6 text-center">
              <div className="text-3xl font-bold text-gray-900 mb-2" data-testid="stat-total-students">
                {totalStudents}
              </div>
              <div className="text-gray-600">Total Students</div>
            </CardContent>
          </Card>
          
          <Card className="border border-gray-200">
            <CardContent className="p-6 text-center">
              <div className="text-3xl font-bold text-gray-900 mb-2" data-testid="stat-total-courses">
                {courses.length}
              </div>
              <div className="text-gray-600">Active Courses</div>
            </CardContent>
          </Card>
          
          <Card className="border border-gray-200">
            <CardContent className="p-6 text-center">
              <div className="text-3xl font-bold text-gray-900 mb-2" data-testid="stat-avg-rating">
                {averageRating.toFixed(1)}
              </div>
              <div className="text-gray-600">Average Rating</div>
            </CardContent>
          </Card>
          
          <Card className="border border-gray-200">
            <CardContent className="p-6 text-center">
              <div className="text-3xl font-bold text-gray-900 mb-2" data-testid="stat-earnings">
                ${Math.round(monthlyEarnings).toLocaleString()}
              </div>
              <div className="text-gray-600">Est. Earnings</div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="courses" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="courses">My Courses</TabsTrigger>
            <TabsTrigger value="sessions">Live Sessions</TabsTrigger>
          </TabsList>
          
          <TabsContent value="courses" className="mt-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-gray-900">My Courses</h3>
              <Button data-testid="button-create-course">Create Course</Button>
            </div>
            
            {courses.length > 0 ? (
              <div className="space-y-4">
                {courses.map((course, index) => (
                  <Card key={course.id} className="border border-gray-200" data-testid={`card-instructor-course-${index}`}>
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <h4 className="text-lg font-semibold text-gray-900" data-testid={`title-instructor-course-${index}`}>
                              {course.title}
                            </h4>
                            <Badge variant={course.isPublished ? "default" : "secondary"}>
                              {course.isPublished ? "Published" : "Draft"}
                            </Badge>
                          </div>
                          <p className="text-gray-600 text-sm mb-2" data-testid={`students-count-${index}`}>
                            {course.enrollmentCount} students enrolled
                          </p>
                        </div>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm" data-testid={`menu-course-${index}`}>
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent>
                            <DropdownMenuItem>Edit Course</DropdownMenuItem>
                            <DropdownMenuItem>View Analytics</DropdownMenuItem>
                            <DropdownMenuItem className="text-red-600">Delete</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                      <div className="flex items-center justify-between text-sm text-gray-600">
                        <div className="flex items-center space-x-4">
                          <span>Rating: {course.rating || '0'}/5.0</span>
                          <span data-testid={`price-${index}`}>${course.price}</span>
                        </div>
                        <span>Level: {course.level}</span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="text-center py-12">
                  <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No courses yet</h3>
                  <p className="text-gray-600 mb-6">Create your first course to start teaching</p>
                  <Button data-testid="button-create-first-course">Create Your First Course</Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>
          
          <TabsContent value="sessions" className="mt-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-gray-900">Live Sessions</h3>
              <Button className="bg-emerald-600 hover:bg-emerald-700" data-testid="button-schedule-session">
                Schedule Session
              </Button>
            </div>
            
            {sessions.length > 0 ? (
              <div className="space-y-4">
                {sessions.map((session, index) => (
                  <Card key={session.id} className="border border-gray-200" data-testid={`card-instructor-session-${index}`}>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h4 className="text-lg font-semibold text-gray-900 mb-1" data-testid={`title-instructor-session-${index}`}>
                            {session.title}
                          </h4>
                          <p className="text-gray-600 text-sm">
                            {new Date(session.scheduledAt).toLocaleDateString()} • {new Date(session.scheduledAt).toLocaleTimeString()}
                          </p>
                        </div>
                        <Badge variant={session.status === 'live' ? 'destructive' : 'default'}>
                          {session.status?.toUpperCase() || 'UNKNOWN'}
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between text-sm text-gray-600">
                        <span data-testid={`session-capacity-${index}`}>
                          Seats: 0/{session.maxAttendees}
                        </span>
                        <span data-testid={`session-price-${index}`}>${session.price} per seat</span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="text-center py-12">
                  <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No sessions scheduled</h3>
                  <p className="text-gray-600 mb-6">Schedule your first live session</p>
                  <Button className="bg-emerald-600 hover:bg-emerald-700" data-testid="button-schedule-first-session">
                    Schedule Your First Session
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </section>
  );
}
