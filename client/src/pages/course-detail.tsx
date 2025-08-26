import { useParams } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import NavigationHeader from "@/components/navigation-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Star, Clock, Users, PlayCircle } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Course, Module, Lesson } from "@shared/schema";

export default function CourseDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { toast } = useToast();

  const { data: course, isLoading } = useQuery<Course>({
    queryKey: ["/api/courses", id],
  });

  const { data: modules = [] } = useQuery<Module[]>({
    queryKey: ["/api/courses", id, "modules"],
    enabled: !!id,
  });

  const enrollMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", `/api/courses/${id}/enroll`);
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Enrolled Successfully!",
        description: "You've been enrolled in the course.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "courses"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Enrollment Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <NavigationHeader />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-3/4 mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2 mb-8"></div>
            <div className="h-64 bg-gray-200 rounded mb-8"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-gray-50">
        <NavigationHeader />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900">Course not found</h1>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <NavigationHeader />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <div className="mb-6">
              <Badge variant="secondary" className="mb-2">{course.level}</Badge>
              <h1 className="text-3xl font-bold text-gray-900 mb-4" data-testid="text-course-title">
                {course.title}
              </h1>
              <p className="text-lg text-gray-600 mb-4">
                {course.description}
              </p>
              
              <div className="flex items-center space-x-6 text-sm text-gray-500">
                <div className="flex items-center">
                  <Star className="w-4 h-4 text-yellow-400 fill-current mr-1" />
                  <span>{course.rating || '0'} rating</span>
                </div>
                <div className="flex items-center">
                  <Users className="w-4 h-4 mr-1" />
                  <span>{course.enrollmentCount} students</span>
                </div>
                <div className="flex items-center">
                  <Clock className="w-4 h-4 mr-1" />
                  <span>{course.duration} hours</span>
                </div>
              </div>
            </div>

            <Tabs defaultValue="overview" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="curriculum">Curriculum</TabsTrigger>
                <TabsTrigger value="reviews">Reviews</TabsTrigger>
              </TabsList>
              
              <TabsContent value="overview" className="mt-6">
                <Card>
                  <CardHeader>
                    <CardTitle>What you'll learn</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600">
                      {course.description}
                    </p>
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="curriculum" className="mt-6">
                <div className="space-y-4">
                  {modules.map((module, index) => (
                    <Card key={module.id}>
                      <CardHeader>
                        <CardTitle className="text-lg">
                          Module {index + 1}: {module.title}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-gray-600 mb-4">{module.description}</p>
                        {/* Lessons would be loaded here */}
                        <div className="flex items-center text-sm text-gray-500">
                          <PlayCircle className="w-4 h-4 mr-1" />
                          <span>Lessons coming soon</span>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                  
                  {modules.length === 0 && (
                    <Card>
                      <CardContent className="text-center py-8">
                        <p className="text-gray-500">Curriculum is being prepared...</p>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </TabsContent>
              
              <TabsContent value="reviews" className="mt-6">
                <Card>
                  <CardContent className="text-center py-8">
                    <p className="text-gray-500">Reviews coming soon...</p>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <Card className="sticky top-4">
              <CardContent className="p-6">
                <div className="text-center mb-6">
                  <div className="text-3xl font-bold text-gray-900 mb-2" data-testid="text-course-price">
                    ${course.price}
                  </div>
                  {course.discountPrice && (
                    <div className="text-lg text-gray-500 line-through">
                      ${course.discountPrice}
                    </div>
                  )}
                </div>
                
                {user ? (
                  <Button 
                    className="w-full mb-4" 
                    size="lg"
                    onClick={() => enrollMutation.mutate()}
                    disabled={enrollMutation.isPending}
                    data-testid="button-enroll"
                  >
                    {enrollMutation.isPending ? "Enrolling..." : "Enroll Now"}
                  </Button>
                ) : (
                  <Button className="w-full mb-4" size="lg" asChild>
                    <a href="/auth" data-testid="button-login-to-enroll">Login to Enroll</a>
                  </Button>
                )}
                
                <div className="text-center text-sm text-gray-500 mb-4">
                  30-day money-back guarantee
                </div>
                
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Full lifetime access</span>
                    <span>✓</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Mobile and TV access</span>
                    <span>✓</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Certificate of completion</span>
                    <span>✓</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
