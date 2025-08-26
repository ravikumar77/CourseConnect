import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { BookOpen, CheckCircle, Clock, Calendar } from "lucide-react";
import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import type { Enrollment, SessionBooking } from "@shared/schema";

export default function StudentDashboard() {
  const { user } = useAuth();

  const { data: enrollments = [], isLoading: enrollmentsLoading } = useQuery<Enrollment[]>({
    queryKey: ["/api/users", user?.id, "courses"],
    enabled: !!user?.id,
  });

  const { data: bookings = [] } = useQuery<SessionBooking[]>({
    queryKey: ["/api/users", user?.id, "bookings"],
    enabled: !!user?.id,
  });

  const completedCourses = enrollments.filter(e => e.isCompleted).length;
  const totalStudyHours = enrollments.reduce((acc, e) => acc + ((e.progress || 0) * 2), 0); // Estimate hours

  if (enrollmentsLoading) {
    return (
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/2 mb-4"></div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
              {[...Array(3)].map((_, i) => (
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
          <h2 className="text-3xl font-bold text-gray-900 mb-2" data-testid="heading-dashboard">
            My Dashboard
          </h2>
          <p className="text-lg text-gray-600">Track your learning progress and access your courses</p>
        </div>

        {/* Progress Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <Card className="bg-blue-50 border-blue-200">
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-3 rounded-full bg-primary">
                  <BookOpen className="w-6 h-6 text-white" />
                </div>
                <div className="ml-4">
                  <div className="text-2xl font-bold text-gray-900" data-testid="stat-enrolled-courses">
                    {enrollments.length}
                  </div>
                  <div className="text-gray-600">Enrolled Courses</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-emerald-50 border-emerald-200">
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-3 rounded-full bg-emerald-600">
                  <CheckCircle className="w-6 h-6 text-white" />
                </div>
                <div className="ml-4">
                  <div className="text-2xl font-bold text-gray-900" data-testid="stat-completed-courses">
                    {completedCourses}
                  </div>
                  <div className="text-gray-600">Completed</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-yellow-50 border-yellow-200">
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-3 rounded-full bg-yellow-500">
                  <Clock className="w-6 h-6 text-white" />
                </div>
                <div className="ml-4">
                  <div className="text-2xl font-bold text-gray-900" data-testid="stat-study-hours">
                    {Math.round(totalStudyHours)}
                  </div>
                  <div className="text-gray-600">Hours Learned</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Current Courses */}
        <div className="mb-12">
          <h3 className="text-2xl font-bold text-gray-900 mb-6">Continue Learning</h3>
          
          {enrollments.filter(e => !e.isCompleted).length > 0 ? (
            <div className="space-y-4">
              {enrollments.filter(e => !e.isCompleted).map((enrollment, index) => (
                <Card key={enrollment.id} className="border border-gray-200" data-testid={`card-course-progress-${index}`}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="w-16 h-16 rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center">
                          <BookOpen className="w-8 h-8 text-white" />
                        </div>
                        <div className="flex-1">
                          <h4 className="text-lg font-semibold text-gray-900 mb-1" data-testid={`title-course-${index}`}>
                            Course Title
                          </h4>
                          <p className="text-gray-600 text-sm mb-2">by Instructor</p>
                          <div className="flex items-center space-x-3">
                            <Progress value={enrollment.progress} className="w-32" />
                            <span className="text-sm text-gray-600" data-testid={`progress-${index}`}>
                              {enrollment.progress}% Complete
                            </span>
                          </div>
                        </div>
                      </div>
                      <Button data-testid={`button-continue-${index}`}>Continue</Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="text-center py-12">
                <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No active courses</h3>
                <p className="text-gray-600 mb-6">Start learning by enrolling in a course</p>
                <Link href="/courses">
                  <Button data-testid="button-browse-courses">Browse Courses</Button>
                </Link>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Upcoming Sessions */}
        <div>
          <h3 className="text-2xl font-bold text-gray-900 mb-6">My Booked Sessions</h3>
          
          {bookings.length > 0 ? (
            <div className="space-y-4">
              {bookings.map((booking, index) => (
                <Card key={booking.id} className="border border-gray-200" data-testid={`card-booked-session-${index}`}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <Calendar className="w-8 h-8 text-gray-400" />
                        <div>
                          <h4 className="text-lg font-semibold text-gray-900">Live Session</h4>
                          <p className="text-gray-600">Upcoming session details</p>
                        </div>
                      </div>
                      <div className="flex space-x-3">
                        <Button variant="outline" data-testid={`button-cancel-${index}`}>Cancel</Button>
                        <Button className="bg-emerald-600 hover:bg-emerald-700" data-testid={`button-join-${index}`}>
                          Join Session
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="text-center py-12">
                <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No booked sessions</h3>
                <p className="text-gray-600 mb-6">Book a live session to learn from experts</p>
                <Link href="/live-sessions">
                  <Button data-testid="button-browse-sessions">Browse Live Sessions</Button>
                </Link>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </section>
  );
}
